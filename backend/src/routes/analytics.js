const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Analytics dashboard
router.get('/dashboard', authenticate, async (req, res) => {
  const firmId = req.user.firmId;
  try {
    const [
      totalClients, pendingTasks, overdueTasks, todayDeadlines,
      upcomingDeadlines, totalRevenue, pendingInvoices
    ] = await Promise.all([
      prisma.client.count({ where: { firmId } }),
      prisma.task.count({ where: { client: { firmId }, status: { in: ['DOCUMENTS_PENDING', 'IN_PROGRESS', 'UNDER_REVIEW'] } } }),
      prisma.task.count({ where: { client: { firmId }, dueDate: { lt: new Date() }, status: { not: 'DONE' } } }),
      prisma.deadline.count({ where: { client: { firmId }, dueDate: { gte: new Date(new Date().setHours(0,0,0,0)), lt: new Date(new Date().setHours(23,59,59,999)) }, status: 'UPCOMING' } }),
      prisma.deadline.count({ where: { client: { firmId }, dueDate: { gte: new Date(), lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, status: 'UPCOMING' } }),
      prisma.invoice.aggregate({ where: { client: { firmId }, status: 'PAID' }, _sum: { total: true } }),
      prisma.invoice.aggregate({ where: { client: { firmId }, status: { in: ['SENT', 'OVERDUE'] } }, _sum: { total: true } })
    ]);

    res.json({
      totalClients,
      pendingTasks,
      overdueTasks,
      todayDeadlines,
      upcomingDeadlines,
      totalRevenue: totalRevenue._sum.total || 0,
      pendingInvoices: pendingInvoices._sum.total || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Revenue analytics
router.get('/revenue', authenticate, async (req, res) => {
  const firmId = req.user.firmId;
  const { months = 12 } = req.query;
  try {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const invoices = await prisma.invoice.findMany({
      where: { client: { firmId }, status: 'PAID', paidAt: { gte: startDate } },
      select: { paidAt: true, total: true }
    });

    const monthlyRevenue = {};
    invoices.forEach(inv => {
      const key = `${inv.paidAt.getFullYear()}-${String(inv.paidAt.getMonth() + 1).padStart(2, '0')}`;
      monthlyRevenue[key] = (monthlyRevenue[key] || 0) + inv.total;
    });

    const result = Object.entries(monthlyRevenue)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, revenue]) => ({ month, revenue }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch revenue data' });
  }
});

// Revenue by service type
router.get('/revenue-by-service', authenticate, async (req, res) => {
  const firmId = req.user.firmId;
  try {
    const items = await prisma.invoiceItem.findMany({
      where: { invoice: { client: { firmId }, status: 'PAID' }, serviceType: { not: null } },
      select: { serviceType: true, amount: true }
    });

    const byService = {};
    items.forEach(item => {
      const key = item.serviceType;
      byService[key] = (byService[key] || 0) + item.amount;
    });

    const result = Object.entries(byService).map(([service, amount]) => ({ service, amount }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch revenue by service' });
  }
});

// Top clients by billing
router.get('/top-clients', authenticate, async (req, res) => {
  const firmId = req.user.firmId;
  try {
    const invoices = await prisma.invoice.findMany({
      where: { client: { firmId }, status: 'PAID' },
      select: { clientId: true, total: true, client: { select: { name: true } } }
    });

    const byClient = {};
    invoices.forEach(inv => {
      if (!byClient[inv.clientId]) byClient[inv.clientId] = { clientId: inv.clientId, name: inv.client.name, total: 0 };
      byClient[inv.clientId].total += inv.total;
    });

    const result = Object.values(byClient)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top clients' });
  }
});

// Team utilization
router.get('/utilization', authenticate, async (req, res) => {
  const firmId = req.user.firmId;
  const { from, to } = req.query;
  try {
    const where = { client: { firmId } };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    const logs = await prisma.timeLog.findMany({
      where,
      select: { userId: true, hours: true, user: { select: { name: true } } }
    });

    const byUser = {};
    logs.forEach(log => {
      if (!byUser[log.userId]) byUser[log.userId] = { userId: log.userId, name: log.user.name, hours: 0 };
      byUser[log.userId].hours += log.hours;
    });

    res.json(Object.values(byUser).sort((a, b) => b.hours - a.hours));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch utilization data' });
  }
});

module.exports = router;
