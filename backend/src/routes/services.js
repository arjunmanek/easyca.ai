const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get services for a client
router.get('/', authenticate, async (req, res) => {
  const { clientId } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;

    const services = await prisma.clientService.findMany({
      where,
      include: { client: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Add service to client
router.post('/', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { clientId, serviceType, rate, notes } = req.body;
  if (!clientId || !serviceType) return res.status(400).json({ error: 'clientId and serviceType required' });

  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const service = await prisma.clientService.create({
      data: { clientId, serviceType, rate: rate || null, notes },
      include: { client: { select: { id: true, name: true } } }
    });
    res.status(201).json(service);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add service' });
  }
});

// Update service
router.put('/:id', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  const { isActive, rate, notes } = req.body;
  try {
    const service = await prisma.clientService.update({
      where: { id: req.params.id },
      data: { isActive, rate, notes },
      include: { client: { select: { id: true, name: true } } }
    });
    res.json(service);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update service' });
  }
});

// Delete service
router.delete('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    await prisma.clientService.delete({ where: { id: req.params.id } });
    res.json({ message: 'Service removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove service' });
  }
});

module.exports = router;
