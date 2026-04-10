const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all users in firm
router.get('/', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { firmId: req.user.firmId },
      select: { id: true, name: true, email: true, role: true, phone: true, isActive: true, createdAt: true }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Create staff user
router.post('/', authenticate, requireRole('ADMIN_CA'), [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').trim().notEmpty(),
  body('role').isIn(['STAFF', 'CLIENT', 'ADMIN_CA'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password, name, role, phone, clientId } = req.body;
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email, password: hashedPassword, name, role, phone,
        firmId: role !== 'CLIENT' ? req.user.firmId : null,
        clientId: role === 'CLIENT' ? clientId : null
      },
      select: { id: true, name: true, email: true, role: true, phone: true, isActive: true }
    });

    // Link user to client if CLIENT role
    if (role === 'CLIENT' && clientId) {
      await prisma.client.update({
        where: { id: clientId, firmId: req.user.firmId },
        data: { userId: user.id }
      });
    }

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/:id', authenticate, requireRole('ADMIN_CA'), async (req, res) => {
  const { name, phone, isActive } = req.body;
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, firmId: req.user.firmId }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { name, phone, isActive },
      select: { id: true, name: true, email: true, role: true, phone: true, isActive: true }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

module.exports = router;
