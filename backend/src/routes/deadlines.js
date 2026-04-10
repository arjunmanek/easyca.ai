const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get deadlines
router.get('/', authenticate, async (req, res) => {
  const { clientId, status, from, to } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;
    if (from || to) {
      where.dueDate = {};
      if (from) where.dueDate.gte = new Date(from);
      if (to) where.dueDate.lte = new Date(to);
    }

    const deadlines = await prisma.deadline.findMany({
      where,
      include: { client: { select: { id: true, name: true } } },
      orderBy: { dueDate: 'asc' }
    });
    res.json(deadlines);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch deadlines' });
  }
});

// Create deadline
router.post('/', authenticate, requireRole('ADMIN_CA', 'STAFF'), [
  body('title').trim().notEmpty(),
  body('clientId').notEmpty(),
  body('dueDate').isISO8601()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, clientId, dueDate, serviceType, reminder7Day, reminder3Day, reminderSameDay } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const deadline = await prisma.deadline.create({
      data: {
        title, description, clientId,
        dueDate: new Date(dueDate),
        serviceType,
        reminder7Day: reminder7Day !== false,
        reminder3Day: reminder3Day !== false,
        reminderSameDay: reminderSameDay !== false
      },
      include: { client: { select: { id: true, name: true } } }
    });
    res.status(201).json(deadline);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create deadline' });
  }
});

// Update deadline
router.put('/:id', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { title, description, dueDate, status, serviceType } = req.body;
  try {
    const deadline = await prisma.deadline.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!deadline) return res.status(404).json({ error: 'Deadline not found' });

    const updateData = { title, description, status, serviceType };
    if (dueDate) updateData.dueDate = new Date(dueDate);
    if (status === 'COMPLETED') updateData.completedAt = new Date();

    const updated = await prisma.deadline.update({
      where: { id: req.params.id },
      data: updateData,
      include: { client: { select: { id: true, name: true } } }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update deadline' });
  }
});

// Delete deadline
router.delete('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    const deadline = await prisma.deadline.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!deadline) return res.status(404).json({ error: 'Deadline not found' });
    await prisma.deadline.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deadline deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete deadline' });
  }
});

module.exports = router;
