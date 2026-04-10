import React, { useState, useEffect } from 'react';
import api from '../api';

const SERVICE_TYPES = ['GST_FILING','ITR','TDS','AUDIT','ROC','COMPLIANCE'];

export default function DeadlineCalendarPage() {
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', clientId: '', dueDate: '', serviceType: 'GST_FILING', description: '' });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    try {
      const [dlRes, clRes] = await Promise.all([api.get('/deadlines'), api.get('/clients')]);
      setDeadlines(dlRes.data);
      setClients(clRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/deadlines', form);
      setShowModal(false);
      setForm({ title: '', clientId: '', dueDate: '', serviceType: 'GST_FILING', description: '' });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleComplete = async (id: string) => {
    try { await api.put(`/deadlines/${id}`, { status: 'COMPLETED' }); load(); } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete deadline?')) return;
    try { await api.delete(`/deadlines/${id}`); load(); } catch (e) { console.error(e); }
  };

  const filtered = filter === 'all' ? deadlines : deadlines.filter(d => d.status === filter.toUpperCase());

  const getDaysLeft = (date: string) => Math.ceil((new Date(date).getTime() - Date.now()) / (1000*60*60*24));

  const getColor = (daysLeft: number, status: string) => {
    if (status === 'COMPLETED') return { bg: '#dcfce7', color: '#15803d' };
    if (daysLeft < 0) return { bg: '#fee2e2', color: '#dc2626' };
    if (daysLeft <= 3) return { bg: '#fef3c7', color: '#b45309' };
    if (daysLeft <= 7) return { bg: '#fff7ed', color: '#ea580c' };
    return { bg: '#eff6ff', color: '#1d4ed8' };
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const overdue = deadlines.filter(d => d.status === 'UPCOMING' && getDaysLeft(d.dueDate) < 0).length;
  const dueSoon = deadlines.filter(d => d.status === 'UPCOMING' && getDaysLeft(d.dueDate) >= 0 && getDaysLeft(d.dueDate) <= 7).length;
  const upcoming = deadlines.filter(d => d.status === 'UPCOMING' && getDaysLeft(d.dueDate) > 7).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Deadline Tracker</h1>
          <p className="page-subtitle">Track all compliance deadlines across clients</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Deadline</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '24px' }}>
        <div className="stat-card" style={{ cursor: 'pointer', borderLeft: '4px solid #dc2626' }} onClick={() => setFilter('overdue')}>
          <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
          <div><div className="stat-value" style={{ color: '#dc2626' }}>{overdue}</div><div className="stat-label">Overdue</div></div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer', borderLeft: '4px solid #f59e0b' }} onClick={() => setFilter('upcoming')}>
          <div className="stat-icon" style={{ background: '#fef3c7' }}>⏰</div>
          <div><div className="stat-value" style={{ color: '#d97706' }}>{dueSoon}</div><div className="stat-label">Due in 7 days</div></div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer', borderLeft: '4px solid #22c55e' }} onClick={() => setFilter('all')}>
          <div className="stat-icon" style={{ background: '#dcfce7' }}>📅</div>
          <div><div className="stat-value" style={{ color: '#16a34a' }}>{upcoming}</div><div className="stat-label">Upcoming (&gt;7 days)</div></div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['all', 'upcoming', 'completed', 'overdue'].map(f => (
          <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'} btn-sm`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.length === 0 ? (
          <div className="empty-state card"><div className="empty-state-title">No deadlines found</div></div>
        ) : filtered.map(dl => {
          const daysLeft = getDaysLeft(dl.dueDate);
          const { bg, color } = getColor(daysLeft, dl.status);
          return (
            <div key={dl.id} className="card" style={{ padding: '16px 20px', borderLeft: `4px solid ${color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                    <h3 style={{ fontWeight: '600', fontSize: '15px' }}>{dl.title}</h3>
                    {dl.serviceType && <span className="badge badge-blue" style={{ fontSize: '11px' }}>{dl.serviceType.replace(/_/g,' ')}</span>}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                    📍 {dl.client?.name} &nbsp;|&nbsp; 📅 {new Date(dl.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    {dl.description && <> &nbsp;|&nbsp; {dl.description}</>}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ background: bg, color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                    {dl.status === 'COMPLETED' ? '✓ Done' : daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                  </span>
                  {dl.status !== 'COMPLETED' && (
                    <button onClick={() => handleComplete(dl.id)} className="btn btn-accent btn-sm">Mark Done</button>
                  )}
                  <button onClick={() => handleDelete(dl.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}>✕</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add Compliance Deadline</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Deadline Title *</label>
                  <input className="form-input" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="e.g. GSTR-1 Monthly Filing" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Client *</label>
                  <select className="form-select" value={form.clientId} onChange={e => setForm(f => ({...f, clientId: e.target.value}))} required>
                    <option value="">Select client...</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Due Date *</label>
                    <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({...f, dueDate: e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Type</label>
                    <select className="form-select" value={form.serviceType} onChange={e => setForm(f => ({...f, serviceType: e.target.value}))}>
                      {SERVICE_TYPES.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input className="form-input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add Deadline'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
