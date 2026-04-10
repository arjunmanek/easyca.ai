import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';

interface DashboardStats {
  totalClients: number;
  pendingTasks: number;
  overdueTasks: number;
  todayDeadlines: number;
  upcomingDeadlines: number;
  totalRevenue: number;
  pendingInvoices: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, tasksRes, deadlinesRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/tasks?status=IN_PROGRESS'),
          api.get('/deadlines?status=UPCOMING')
        ]);
        setStats(statsRes.data);
        setRecentTasks(tasksRes.data.slice(0, 5));
        setUpcomingDeadlines(deadlinesRes.data.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const statCards = [
    { label: 'Total Clients', value: stats?.totalClients || 0, icon: '👥', color: '#dbeafe', iconColor: '#1d4ed8' },
    { label: 'Pending Tasks', value: stats?.pendingTasks || 0, icon: '⏳', color: '#fef3c7', iconColor: '#d97706' },
    { label: 'Overdue Tasks', value: stats?.overdueTasks || 0, icon: '⚠️', color: '#fee2e2', iconColor: '#dc2626' },
    { label: 'Upcoming Deadlines', value: stats?.upcomingDeadlines || 0, icon: '📅', color: '#e0e7ff', iconColor: '#4f46e5' },
    { label: 'Revenue Collected', value: fmt(stats?.totalRevenue || 0), icon: '💰', color: '#dcfce7', iconColor: '#16a34a' },
    { label: 'Pending Invoices', value: fmt(stats?.pendingInvoices || 0), icon: '🧾', color: '#fce7f3', iconColor: '#db2777' },
  ];

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      DOCUMENTS_PENDING: 'badge-yellow', IN_PROGRESS: 'badge-blue',
      UNDER_REVIEW: 'badge-purple', FILED: 'badge-green', DONE: 'badge-gray'
    };
    const labels: Record<string, string> = {
      DOCUMENTS_PENDING: 'Docs Pending', IN_PROGRESS: 'In Progress',
      UNDER_REVIEW: 'Under Review', FILED: 'Filed', DONE: 'Done'
    };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{labels[status] || status}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="page-subtitle">Here's an overview of your practice today</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/clients" className="btn btn-outline">View All Clients</Link>
          <Link to="/tasks" className="btn btn-primary">Task Board</Link>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: card.color }}>
              <span style={{ fontSize: '22px' }}>{card.icon}</span>
            </div>
            <div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Tasks</h3>
            <Link to="/tasks" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {recentTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div>No active tasks</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentTasks.map(task => (
                <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--gray-800)' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>{task.client?.name}</div>
                  </div>
                  {getStatusBadge(task.status)}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Deadlines</h3>
            <Link to="/deadlines" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div>No upcoming deadlines</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {upcomingDeadlines.map(dl => {
                const daysLeft = Math.ceil((new Date(dl.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const isUrgent = daysLeft <= 3;
                return (
                  <div key={dl.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: isUrgent ? '#fff7ed' : 'var(--gray-50)', borderRadius: '8px', borderLeft: `3px solid ${isUrgent ? '#f59e0b' : 'var(--secondary)'}` }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--gray-800)' }}>{dl.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>{dl.client?.name}</div>
                    </div>
                    <span className={`badge ${isUrgent ? 'badge-yellow' : 'badge-blue'}`}>
                      {daysLeft <= 0 ? 'Today' : `${daysLeft}d left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
