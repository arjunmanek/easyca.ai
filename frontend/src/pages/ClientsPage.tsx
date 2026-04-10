import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const SERVICE_TYPES = ['GST_FILING','ITR','TDS','AUDIT','ROC','COMPLIANCE','OTHER'];

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', pan: '', gstin: '', address: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/clients', { params: { search: search || undefined } });
      setClients(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/clients', form);
      setShowModal(false);
      setForm({ name: '', email: '', phone: '', pan: '', gstin: '', address: '', notes: '' });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this client?')) return;
    try { await api.delete(`/clients/${id}`); load(); } catch (e) { console.error(e); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">{clients.length} clients in your firm</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Client</button>
      </div>

      <div className="card" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: 'var(--gray-400)' }}>🔍</span>
        <input
          style={{ border: 'none', outline: 'none', fontSize: '14px', flex: 1 }}
          placeholder="Search by name, email, PAN, GSTIN..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>PAN / GSTIN</th>
              <th>Phone</th>
              <th>Services</th>
              <th>Tasks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No clients found</td></tr>
            ) : clients.map(client => (
              <tr key={client.id}>
                <td>
                  <div style={{ fontWeight: '600', color: 'var(--gray-800)' }}>{client.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{client.email}</div>
                </td>
                <td>
                  <div style={{ fontSize: '13px' }}>{client.pan || '—'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{client.gstin || '—'}</div>
                </td>
                <td style={{ fontSize: '13px' }}>{client.phone || '—'}</td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {client.services?.slice(0, 2).map((s: any) => (
                      <span key={s.id} className="badge badge-blue" style={{ fontSize: '11px' }}>
                        {s.serviceType.replace('_', ' ')}
                      </span>
                    ))}
                    {client.services?.length > 2 && <span className="badge badge-gray" style={{ fontSize: '11px' }}>+{client.services.length - 2}</span>}
                  </div>
                </td>
                <td>
                  <span className="badge badge-gray">{client._count?.tasks || 0} tasks</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link to={`/clients/${client.id}`} className="btn btn-outline btn-sm">View</Link>
                    <button onClick={() => handleDelete(client.id)} className="btn btn-danger btn-sm">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add New Client</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Client Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">PAN</label>
                    <input className="form-input" value={form.pan} onChange={e => setForm(f => ({...f, pan: e.target.value.toUpperCase()}))} maxLength={10} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GSTIN</label>
                    <input className="form-input" value={form.gstin} onChange={e => setForm(f => ({...f, gstin: e.target.value.toUpperCase()}))} maxLength={15} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input className="form-input" value={form.address} onChange={e => setForm(f => ({...f, address: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} rows={2} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add Client'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
