import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@firm1.com');
  const [password, setPassword] = useState('Demo@123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-text">easy<span className="auth-logo-dot">ca</span>.ai</div>
          <div className="auth-subtitle">Practice Management for Chartered Accountants</div>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p style={{ fontSize: '14px', color: 'var(--gray-500)', marginBottom: '28px' }}>
          Sign in to your practice dashboard
        </p>
        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@firm1.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="divider" />
        <div style={{ background: 'var(--gray-50)', borderRadius: '8px', padding: '16px', fontSize: '13px' }}>
          <div style={{ fontWeight: '600', marginBottom: '8px', color: 'var(--gray-700)' }}>Demo Credentials:</div>
          <div style={{ color: 'var(--gray-600)', lineHeight: '1.8' }}>
            <div>Admin CA: <strong>admin@firm1.com</strong></div>
            <div>Staff: <strong>staff@firm1.com</strong></div>
            <div>Client: <strong>client@firm1.com</strong></div>
            <div>Password: <strong>Demo@123456</strong></div>
          </div>
        </div>
        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--gray-500)' }}>
          New firm? <Link to="/register" style={{ color: 'var(--secondary)', fontWeight: '600' }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}
