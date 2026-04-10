const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const generateInvoiceNo = async (firmId) => {
  const count = await prisma.invoice.count({ where: { client: { firmId } } });
  return `INV-${String(count + 1).padStart(4, '0')}`;
};

// Get invoices
router.get('/', authenticate, async (req, res) => {
  const { clientId, status } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        client: { select: { id: true, name: true, email: true } },
        items: true,
        _count: { select: { timeLogs: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get single invoice
router.get('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } },
      include: {
        client: true,
        items: true,
        timeLogs: { include: { user: { select: { name: true } } } }
      }
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Create invoice
router.post('/', authenticate, requireRole('ADMIN_CA', 'STAFF'), [
  body('clientId').notEmpty(),
  body('dueDate').isISO8601()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { clientId, dueDate, items, notes, tax, timeLogIds } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const invoiceItems = items || [];
    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const taxAmount = tax || 0;
    const total = subtotal + taxAmount;
    const invoiceNo = await generateInvoiceNo(req.user.firmId);

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo,
        clientId,
        dueDate: new Date(dueDate),
        subtotal, tax: taxAmount, total, notes,
        items: { create: invoiceItems.map(i => ({
          description: i.description,
          quantity: i.quantity,
          rate: i.rate,
          amount: i.quantity * i.rate,
          serviceType: i.serviceType
        }))},
        timeLogs: timeLogIds ? { connect: timeLogIds.map(id => ({ id })) } : undefined
      },
      include: { client: { select: { id: true, name: true } }, items: true }
    });
    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Update invoice status
router.patch('/:id/status', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { status, paidAmount } = req.body;
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const updateData = { status };
    if (status === 'PAID') {
      updateData.paidAt = new Date();
      updateData.paidAmount = paidAmount || invoice.total;
    }

    const updated = await prisma.invoice.update({
      where: { id: req.params.id },
      data: updateData,
      include: { client: { select: { id: true, name: true } }, items: true }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

// Delete invoice
router.delete('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    await prisma.invoice.delete({ where: { id: req.params.id } });
    res.json({ message: 'Invoice deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

module.exports = router;
