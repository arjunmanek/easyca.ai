const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get messages for a client
router.get('/', authenticate, async (req, res) => {
  const { clientId } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;

    const messages = await prisma.message.findMany({
      where,
      include: { sender: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: 'asc' }
    });

    // Mark messages as read
    if (clientId) {
      await prisma.message.updateMany({
        where: { clientId, senderId: { not: req.user.id }, isRead: false },
        data: { isRead: true }
      });
    }

    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send message
router.post('/', authenticate, async (req, res) => {
  const { clientId, content, attachments } = req.body;
  if (!clientId || !content) return res.status(400).json({ error: 'clientId and content required' });

  try {
    const client = await prisma.client.findFirst({
      where: {
        id: clientId,
        OR: [
          { firmId: req.user.firmId },
          { userId: req.user.id }
        ]
      }
    });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const message = await prisma.message.create({
      data: {
        content, clientId, senderId: req.user.id,
        attachments: attachments || []
      },
      include: { sender: { select: { id: true, name: true, role: true } } }
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
