const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all tasks for firm
router.get('/', authenticate, async (req, res) => {
  const { status, clientId, assigneeId } = req.query;
  try {
    const where = {
      client: { firmId: req.user.firmId }
    };
    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (assigneeId) where.assigneeId = assigneeId;

    const tasks = await prisma.task.findMany({
      where,
      include: {
        client: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } }
      },
      orderBy: { updatedAt: 'desc' }
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get task by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } },
      include: {
        client: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
        timeLogs: { include: { user: { select: { id: true, name: true } } } }
      }
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// Create task
router.post('/', authenticate, requireRole('ADMIN_CA', 'STAFF'), [
  body('title').trim().notEmpty(),
  body('clientId').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, clientId, assigneeId, dueDate, serviceType, priority, tags } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const task = await prisma.task.create({
      data: {
        title, description, clientId, assigneeId,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        serviceType, priority: priority || 'MEDIUM',
        tags: tags || []
      },
      include: {
        client: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } }
      }
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task
router.put('/:id', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { title, description, status, assigneeId, dueDate, serviceType, priority, tags } = req.body;
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const updateData = { title, description, status, assigneeId, serviceType, priority, tags };
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (status === 'DONE' || status === 'FILED') updateData.completedAt = new Date();

    const updated = await prisma.task.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        client: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } }
      }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete task
router.delete('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    await prisma.task.delete({ where: { id: req.params.id } });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
