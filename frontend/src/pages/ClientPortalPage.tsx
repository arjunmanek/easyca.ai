import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function ClientPortalPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.clientId) return;
    const load = async () => {
      try {
        const [clientRes, msgRes] = await Promise.all([
          api.get(`/clients/${user.clientId}`),
          api.get('/messages', { params: { clientId: user.clientId } })
        ]);
        setData(clientRes.data);
        setMessages(msgRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    try {
      const res = await api.post('/messages', { clientId: user?.clientId, content: newMsg });
      setMessages(m => [...m, res.data]);
      setNewMsg('');
    } catch (e) { console.error(e); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const statusBadge = (status: string) => {
    const map: Record<string,string> = { DOCUMENTS_PENDING: 'badge-yellow', IN_PROGRESS: 'badge-blue', UNDER_REVIEW: 'badge-purple', FILED: 'badge-green', DONE: 'badge-gray' };
    const lbl: Record<string,string> = { DOCUMENTS_PENDING: 'Docs Pending', IN_PROGRESS: 'In Progress', UNDER_REVIEW: 'Under Review', FILED: 'Filed', DONE: 'Done' };
    return <span className={`badge ${map[status]||'badge-gray'}`}>{lbl[status]||status}</span>;
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--primary)', color: 'white', padding: '0 32px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: '22px', fontWeight: '800' }}>easy<span style={{ color: '#22C55E' }}>ca</span>.ai</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px' }}>Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'white' }}>Logout</button>
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--gray-900)' }}>{data?.name}</h1>
          <p style={{ color: 'var(--gray-500)' }}>Client Portal — Track your work status and communicate with your CA team</p>
        </div>

        <div className="tab-list">
          {['overview','tasks','documents','messages'].map(tab => (
            <div key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'messages' && messages.filter(m => !m.isRead).length > 0 && (
                <span className="badge badge-red" style={{ marginLeft: '6px', fontSize: '10px' }}>{messages.filter(m => !m.isRead).length}</span>
              )}
            </div>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {[
              { label: 'Active Tasks', value: data?.tasks?.filter((t: any) => t.status !== 'DONE').length || 0, icon: '⏳' },
              { label: 'Documents', value: data?.documents?.length || 0, icon: '📁' },
              { label: 'Invoices', value: data?.invoices?.length || 0, icon: '🧾' }
            ].map(item => (
              <div key={item.label} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>{item.icon}</div>
                <div style={{ fontSize: '32px', fontWeight: '700' }}>{item.value}</div>
                <div style={{ fontSize: '14px', color: 'var(--gray-500)' }}>{item.label}</div>
              </div>
            ))}
            <div className="card" style={{ gridColumn: '1/-1' }}>
              <h3 style={{ fontWeight: '600', marginBottom: '12px' }}>Your Services</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {data?.services?.map((s: any) => (
                  <span key={s.id} className="badge badge-blue">{s.serviceType.replace(/_/g,' ')}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {data?.tasks?.length === 0 ? <div className="empty-state card"><div>No tasks yet</div></div> :
              data?.tasks?.map((t: any) => (
                <div key={t.id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>{t.title}</div>
                      {t.dueDate && <div style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '4px' }}>Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
                    </div>
                    {statusBadge(t.status)}
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'documents' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {data?.documents?.length === 0 ? <div className="empty-state card"><div>No documents yet</div></div> :
              data?.documents?.map((d: any) => (
                <div key={d.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>📄</span>
                    <div>
                      <div style={{ fontWeight: '600' }}>{d.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{d.docType} • {new Date(d.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <a href={`/api/documents/${d.id}/download`} className="btn btn-outline btn-sm">Download</a>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="card" style={{ padding: '0' }}>
            <div style={{ height: '400px', overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No messages yet. Start a conversation!</div>
              ) : messages.map(msg => (
                <div key={msg.id} style={{ display: 'flex', gap: '10px', flexDirection: msg.senderId === user?.id ? 'row-reverse' : 'row' }}>
                  <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px', background: msg.sender?.role === 'CLIENT' ? '#22C55E' : '#1E3A8A' }}>
                    {msg.sender?.name?.charAt(0)}
                  </div>
                  <div style={{ maxWidth: '70%', background: msg.senderId === user?.id ? '#dbeafe' : 'var(--gray-50)', padding: '10px 14px', borderRadius: '12px', fontSize: '14px' }}>
                    <div style={{ fontWeight: '600', fontSize: '12px', marginBottom: '4px', color: 'var(--gray-600)' }}>{msg.sender?.name}</div>
                    {msg.content}
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginTop: '4px' }}>{new Date(msg.createdAt).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} style={{ padding: '16px', borderTop: '1px solid var(--gray-200)', display: 'flex', gap: '12px' }}>
              <input className="form-input" value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Type your message..." style={{ flex: 1 }} />
              <button type="submit" className="btn btn-primary" disabled={!newMsg.trim()}>Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
