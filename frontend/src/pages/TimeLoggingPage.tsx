import React, { useState, useEffect } from 'react';
import api from '../api';

export default function TimeLoggingPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ description: '', clientId: '', hours: '', date: new Date().toISOString().split('T')[0], billable: true, rate: '1500', serviceType: 'GST_FILING' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [logsRes, clientsRes] = await Promise.all([api.get('/time-logs'), api.get('/clients')]);
      setLogs(logsRes.data);
      setClients(clientsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/time-logs', { ...form, hours: parseFloat(form.hours), rate: parseFloat(form.rate) });
      setShowModal(false);
      setForm({ description: '', clientId: '', hours: '', date: new Date().toISOString().split('T')[0], billable: true, rate: '1500', serviceType: 'GST_FILING' });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this time log?')) return;
    try { await api.delete(`/time-logs/${id}`); load(); } catch (e) { console.error(e); }
  };

  const totalHours = logs.reduce((s, l) => s + l.hours, 0);
  const billableHours = logs.filter(l => l.billable).reduce((s, l) => s + l.hours, 0);
  const totalAmount = logs.filter(l => l.billable).reduce((s, l) => s + (l.amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Time Logging</h1>
          <p className="page-subtitle">Track billable hours and recover lost revenue</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Log Time</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>⏱</div>
          <div><div className="stat-value">{totalHours.toFixed(1)}h</div><div className="stat-label">Total Hours Logged</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>💰</div>
          <div><div className="stat-value">{billableHours.toFixed(1)}h</div><div className="stat-label">Billable Hours</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>🧾</div>
          <div><div className="stat-value">₹{totalAmount.toLocaleString('en-IN')}</div><div className="stat-label">Billable Amount</div></div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Date</th><th>Description</th><th>Client</th><th>Service</th><th>Hours</th><th>Rate</th><th>Amount</th><th>Billable</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No time logs yet. Start tracking!</td></tr>
            ) : logs.map(log => (
              <tr key={log.id}>
                <td style={{ fontSize: '13px' }}>{new Date(log.date).toLocaleDateString('en-IN')}</td>
                <td><div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.description}</div></td>
                <td style={{ fontSize: '13px' }}>{log.client?.name}</td>
                <td><span className="badge badge-blue" style={{ fontSize: '11px' }}>{log.serviceType?.replace(/_/g,' ') || '—'}</span></td>
                <td style={{ fontWeight: '600' }}>{log.hours}h</td>
                <td style={{ fontSize: '13px' }}>₹{log.rate?.toLocaleString()}/h</td>
                <td style={{ fontWeight: '600', color: 'var(--accent-dark)' }}>₹{(log.amount || 0).toLocaleString('en-IN')}</td>
                <td><span className={`badge ${log.billable ? 'badge-green' : 'badge-gray'}`}>{log.billable ? 'Billable' : 'Non-bill'}</span></td>
                <td><button onClick={() => handleDelete(log.id)} className="btn btn-danger btn-sm">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Log Time Entry</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <input className="form-input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="What did you work on?" required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Client *</label>
                    <select className="form-select" value={form.clientId} onChange={e => setForm(f => ({...f, clientId: e.target.value}))} required>
                      <option value="">Select...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service</label>
                    <select className="form-select" value={form.serviceType} onChange={e => setForm(f => ({...f, serviceType: e.target.value}))}>
                      {['GST_FILING','ITR','TDS','AUDIT','ROC','COMPLIANCE'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Hours *</label>
                    <input type="number" className="form-input" value={form.hours} onChange={e => setForm(f => ({...f, hours: e.target.value}))} min="0.1" step="0.5" placeholder="e.g. 2.5" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Rate (₹/hr)</label>
                    <input type="number" className="form-input" value={form.rate} onChange={e => setForm(f => ({...f, rate: e.target.value}))} min="0" />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({...f, date: e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Billable</label>
                    <select className="form-select" value={form.billable.toString()} onChange={e => setForm(f => ({...f, billable: e.target.value === 'true'}))}>
                      <option value="true">Yes - Billable</option>
                      <option value="false">No - Non-billable</option>
                    </select>
                  </div>
                </div>
                {form.hours && form.rate && (
                  <div style={{ padding: '12px', background: '#dcfce7', borderRadius: '8px', fontSize: '14px', fontWeight: '600', color: '#15803d' }}>
                    💰 Total: ₹{(parseFloat(form.hours) * parseFloat(form.rate)).toLocaleString('en-IN')}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Log Time'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
