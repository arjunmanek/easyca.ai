import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api';

const COLORS = ['#1E3A8A','#3B82F6','#22C55E','#f59e0b','#ef4444','#7c3aed','#06b6d4','#f97316'];

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [serviceData, setServiceData] = useState<any[]>([]);
  const [topClients, setTopClients] = useState<any[]>([]);
  const [utilization, setUtilization] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [d, r, s, t, u] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics/revenue'),
          api.get('/analytics/revenue-by-service'),
          api.get('/analytics/top-clients'),
          api.get('/analytics/utilization')
        ]);
        setDashboard(d.data);
        setRevenueData(r.data);
        setServiceData(s.data.map((item: any) => ({ name: item.service.replace(/_/g,' '), value: item.amount })));
        setTopClients(t.data);
        setUtilization(u.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Practice health overview and insights</p>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Clients', value: dashboard?.totalClients || 0, icon: '👥', color: '#dbeafe' },
          { label: 'Revenue Collected', value: fmt(dashboard?.totalRevenue || 0), icon: '💰', color: '#dcfce7' },
          { label: 'Pending Invoices', value: fmt(dashboard?.pendingInvoices || 0), icon: '⏳', color: '#fef3c7' },
          { label: 'Pending Tasks', value: dashboard?.pendingTasks || 0, icon: '✅', color: '#e0e7ff' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.color }}><span style={{ fontSize: '22px' }}>{s.icon}</span></div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Revenue Trend (Last 12 months)</h3></div>
          {revenueData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No revenue data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: any) => fmt(v)} />
                <Line type="monotone" dataKey="revenue" stroke="#1E3A8A" strokeWidth={2} dot={{ fill: '#1E3A8A' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Revenue by Service</h3></div>
          {serviceData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={serviceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                  {serviceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Top 10 Clients by Billing</h3></div>
          {topClients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No billing data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topClients} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                <Tooltip formatter={(v: any) => fmt(v)} />
                <Bar dataKey="total" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Team Utilization (Hours)</h3></div>
          {utilization.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No time log data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={utilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="hours" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
