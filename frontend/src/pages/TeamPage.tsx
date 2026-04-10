import React, { useState, useEffect } from 'react';
import api from '../api';

export default function TeamPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STAFF', phone: '', clientId: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [usersRes, clientsRes] = await Promise.all([api.get('/users'), api.get('/clients')]);
      setUsers(usersRes.data);
      setClients(clientsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users', form);
      setShowModal(false);
      setForm({ name: '', email: '', password: '', role: 'STAFF', phone: '', clientId: '' });
      load();
    } catch (e: any) { alert(e.response?.data?.error || 'Failed to create user'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try { await api.put(`/users/${id}`, { isActive: !isActive }); load(); } catch (e) { console.error(e); }
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const roleColors: Record<string,string> = { ADMIN_CA: 'badge-red', STAFF: 'badge-blue', CLIENT: 'badge-green' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Management</h1>
          <p className="page-subtitle">{users.length} team members</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {users.map(user => (
          <div key={user.id} className="card" style={{ padding: '20px', opacity: user.isActive ? 1 : 0.6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div className="avatar" style={{ width: '48px', height: '48px', fontSize: '18px', background: user.role === 'ADMIN_CA' ? '#1E3A8A' : user.role === 'STAFF' ? '#3B82F6' : '#22C55E' }}>
                {getInitials(user.name)}
              </div>
              <div>
                <div style={{ fontWeight: '600', fontSize: '15px' }}>{user.name}</div>
                <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{user.email}</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={`badge ${roleColors[user.role]}`}>{user.role.replace('_', ' ')}</span>
              <button onClick={() => handleToggle(user.id, user.isActive)} className={`btn btn-sm ${user.isActive ? 'btn-outline' : 'btn-accent'}`}>
                {user.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
            {user.phone && <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '8px' }}>📱 {user.phone}</div>}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add Team Member</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select className="form-select" value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))}>
                      <option value="STAFF">Staff</option>
                      <option value="ADMIN_CA">Admin CA</option>
                      <option value="CLIENT">Client</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input type="password" className="form-input" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} minLength={8} required />
                </div>
                {form.role === 'CLIENT' && (
                  <div className="form-group">
                    <label className="form-label">Link to Client</label>
                    <select className="form-select" value={form.clientId} onChange={e => setForm(f => ({...f, clientId: e.target.value}))}>
                      <option value="">Select client to link...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
