const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads', req.user.firmId);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg', '.txt', '.csv'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('File type not allowed'));
  }
});

// Get documents for a client
router.get('/', authenticate, async (req, res) => {
  const { clientId, search, docType } = req.query;
  try {
    const where = { client: { firmId: req.user.firmId } };
    if (clientId) where.clientId = clientId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { docType: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (docType) where.docType = docType;

    const docs = await prisma.document.findMany({
      where,
      include: { client: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Upload document
router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const { clientId, docType, description, tags } = req.body;
  try {
    const client = await prisma.client.findFirst({ where: { id: clientId, firmId: req.user.firmId } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const doc = await prisma.document.create({
      data: {
        name: req.body.name || req.file.originalname,
        fileName: req.file.filename,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        filePath: req.file.path,
        docType: docType || 'OTHER',
        clientId,
        uploadedBy: req.user.id,
        description,
        tags: tags ? JSON.parse(tags) : []
      },
      include: { client: { select: { id: true, name: true } } }
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload document' });
  }
});

// Download document
router.get('/:id/download', authenticate, async (req, res) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (!fs.existsSync(doc.filePath)) return res.status(404).json({ error: 'File not found on disk' });
    res.download(doc.filePath, doc.name);
  } catch (err) {
    res.status(500).json({ error: 'Failed to download document' });
  }
});

// Delete document
router.delete('/:id', authenticate, requireRole('ADMIN_CA', 'STAFF'), async (req, res) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, client: { firmId: req.user.firmId } }
    });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (fs.existsSync(doc.filePath)) fs.unlinkSync(doc.filePath);
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

module.exports = router;
