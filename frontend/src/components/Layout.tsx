import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { to: '/', icon: '⊞', label: 'Dashboard', exact: true },
  { to: '/clients', icon: '👥', label: 'Clients' },
  { to: '/tasks', icon: '✅', label: 'Task Board' },
  { to: '/documents', icon: '📁', label: 'Documents' },
  { to: '/deadlines', icon: '📅', label: 'Deadlines' },
  { to: '/time-logs', icon: '⏱', label: 'Time Logs' },
  { to: '/invoices', icon: '🧾', label: 'Invoices' },
  { to: '/analytics', icon: '📊', label: 'Analytics' },
];

const adminItems = [
  { to: '/team', icon: '👤', label: 'Team' },
  { to: '/settings', icon: '⚙', label: 'Settings' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div>
            <div className="sidebar-logo-text">easy<span style={{ color: '#22C55E' }}>ca</span>.ai</div>
            <div className="sidebar-logo-sub">CA Practice Suite</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-title">Main Menu</div>
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
          {user?.role === 'ADMIN_CA' && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Administration</div>
              {adminItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
                >
                  <span style={{ fontSize: '16px' }}>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          )}
        </nav>
        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px' }}>
            <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px', background: '#3B82F6' }}>
              {getInitials(user?.name || 'U')}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>{user?.role.replace('_', ' ')}</div>
            </div>
            <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,0.6)', padding: '4px 8px' }}>
              Exit
            </button>
          </div>
        </div>
      </aside>
      <main className="main-content">
        <div className="topbar">
          <div style={{ fontSize: '14px', color: 'var(--gray-500)' }}>
            {user?.firmName || 'CA Firm'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="avatar">{getInitials(user?.name || 'U')}</div>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
