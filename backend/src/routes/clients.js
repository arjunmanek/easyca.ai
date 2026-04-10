const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all clients for firm
router.get('/', authenticate, async (req, res) => {
  const { search, service } = req.query;
  try {
    const where = { firmId: req.user.firmId };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { pan: { contains: search, mode: 'insensitive' } },
        { gstin: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (service) {
      where.services = { some: { serviceType: service, isActive: true } };
    }
    const clients = await prisma.client.findMany({
      where,
      include: {
        services: true,
        _count: { select: { tasks: true, documents: true, invoices: true } }
      },
      orderBy: { name: 'asc' }
    });
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// Get single client
router.get('/:id', authenticate, async (req, res) => {
  try {
    const client = await prisma.client.findFirst({
      where: { id: req.params.id, firmId: req.user.firmId },
      include: {
        services: true,
        tasks: { include: { assignee: { select: { id: true, name: true } } }, orderBy: { updatedAt: 'desc' }, take: 10 },
        documents: { orderBy: { createdAt: 'desc' }, take: 10 },
        invoices: { orderBy: { createdAt: 'desc' }, take: 5 },
        deadlines: { orderBy: { dueDate: 'asc' }, where: { status: { not: 'COMPLETED' } } }
      }
    });
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// Create client
router.post('/', authenticate, requireRole('ADMIN_CA', 'STAFF'), [
  body('name').trim().notEmpty(),
  body('email').optional().isEmail().normalizeEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, phone, pan, gstin, address, notes, services } = req.body;
  try {
    const client = await prisma.client.create({
      data: {
        name, email, phone, pan, gstin, address, notes,
        firmId: req.user.firmId,
        services: services ? {
          create: services.map(s => ({ serviceType: s.serviceType, rate: s.rate, notes: s.notes }))
        } : undefined
      },
      include: { services: true }
    });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// Update client
router.put('/:id', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { name, email, phone, pan, gstin, address, notes } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: req.params.id, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const updated = await prisma.client.update({
      where: { id: req.params.id },
      data: { name, email, phone, pan, gstin, address, notes },
      include: { services: true }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update client' });
  }
});

// Delete client
router.delete('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    const client = await prisma.client.findFirst({ where: { id: req.params.id, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });
    await prisma.client.delete({ where: { id: req.params.id } });
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

module.exports = router;
