const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get time logs
router.get('/', authenticate, async (req, res) => {
  const { clientId, userId, from, to, billable } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;
    if (userId) where.userId = userId;
    if (billable !== undefined) where.billable = billable === 'true';
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    const logs = await prisma.timeLog.findMany({
      where,
      include: {
        client: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } },
        task: { select: { id: true, title: true } }
      },
      orderBy: { date: 'desc' }
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch time logs' });
  }
});

// Create time log
router.post('/', authenticate, [
  body('description').trim().notEmpty(),
  body('hours').isFloat({ min: 0.1 }),
  body('clientId').notEmpty(),
  body('date').isISO8601()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { description, hours, clientId, taskId, date, billable, rate, serviceType } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const effectiveRate = rate || 0;
    const log = await prisma.timeLog.create({
      data: {
        description, hours: parseFloat(hours), clientId,
        taskId: taskId || null,
        date: new Date(date),
        billable: billable !== false,
        rate: effectiveRate,
        amount: hours * effectiveRate,
        userId: req.user.id,
        serviceType
      },
      include: {
        client: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } },
        task: { select: { id: true, title: true } }
      }
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create time log' });
  }
});

// Update time log
router.put('/:id', authenticate, async (req, res) => {
  const { description, hours, date, billable, rate, serviceType } = req.body;
  try {
    const log = await prisma.timeLog.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.userId !== req.user.id && req.user.role !== 'ADMIN_CA') {
      return res.status(403).json({ error: 'Not authorized to edit this time log' });
    }

    const effectiveHours = hours !== undefined ? parseFloat(hours) : log.hours;
    const effectiveRate = rate !== undefined ? rate : log.rate;

    const updated = await prisma.timeLog.update({
      where: { id: req.params.id },
      data: {
        description, hours: effectiveHours,
        date: date ? new Date(date) : undefined,
        billable, rate: effectiveRate,
        amount: effectiveHours * effectiveRate,
        serviceType
      },
      include: {
        client: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } }
      }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update time log' });
  }
});

// Delete time log
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const log = await prisma.timeLog.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.userId !== req.user.id && req.user.role !== 'ADMIN_CA') {
      return res.status(403).json({ error: 'Not authorized to delete this time log' });
    }
    await prisma.timeLog.delete({ where: { id: req.params.id } });
    res.json({ message: 'Time log deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete time log' });
  }
});

module.exports = router;
