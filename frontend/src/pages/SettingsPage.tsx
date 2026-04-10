import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';

export default function SettingsPage() {
  const { user } = useAuth();
  const [passwordForm, setPasswordForm] = useState({ current: '', newPassword: '', confirm: '' });
  const [msg, setMsg] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirm) { setMsg('Passwords do not match'); return; }
    setMsg('Password update functionality ready - connect to API endpoint');
    setPasswordForm({ current: '', newPassword: '', confirm: '' });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your firm settings and preferences</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '20px' }}>Firm Profile</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
              <div style={{ color: 'var(--gray-500)', fontSize: '12px' }}>Firm Name</div>
              <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.firmName || 'CA Firm'}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
              <div style={{ color: 'var(--gray-500)', fontSize: '12px' }}>Admin Email</div>
              <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.email}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
              <div style={{ color: 'var(--gray-500)', fontSize: '12px' }}>Your Name</div>
              <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.name}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
              <div style={{ color: 'var(--gray-500)', fontSize: '12px' }}>Role</div>
              <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.role?.replace('_', ' ')}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '20px' }}>Change Password</h3>
          {msg && <div style={{ background: '#dcfce7', color: '#15803d', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '16px' }}>{msg}</div>}
          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" value={passwordForm.current} onChange={e => setPasswordForm(f => ({...f, current: e.target.value}))} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" value={passwordForm.newPassword} onChange={e => setPasswordForm(f => ({...f, newPassword: e.target.value}))} minLength={8} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-input" value={passwordForm.confirm} onChange={e => setPasswordForm(f => ({...f, confirm: e.target.value}))} required />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </div>

        <div className="card" style={{ gridColumn: '1/-1' }}>
          <h3 className="card-title" style={{ marginBottom: '16px' }}>Service Rate Configuration</h3>
          <p style={{ color: 'var(--gray-500)', fontSize: '14px', marginBottom: '20px' }}>Default hourly rates for billing calculations. These can be overridden per client.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {[
              { service: 'GST Filing', rate: '₹5,000 / filing' },
              { service: 'Income Tax Return', rate: '₹10,000 / filing' },
              { service: 'TDS Return', rate: '₹3,000 / quarter' },
              { service: 'Statutory Audit', rate: '₹25,000 / audit' },
              { service: 'ROC Filing', rate: '₹15,000 / filing' },
              { service: 'Compliance', rate: '₹6,000 / month' }
            ].map(item => (
              <div key={item.service} style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '500', fontSize: '14px' }}>{item.service}</span>
                <span className="badge badge-green">{item.rate}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
