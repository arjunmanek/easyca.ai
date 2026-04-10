import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

export default function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.get(`/clients/${id}`).then(r => setClient(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!client) return <div className="page-content">Client not found</div>;

  const statusBadge = (status: string) => {
    const map: Record<string,string> = { DOCUMENTS_PENDING: 'badge-yellow', IN_PROGRESS: 'badge-blue', UNDER_REVIEW: 'badge-purple', FILED: 'badge-green', DONE: 'badge-gray' };
    const lbl: Record<string,string> = { DOCUMENTS_PENDING: 'Docs Pending', IN_PROGRESS: 'In Progress', UNDER_REVIEW: 'Under Review', FILED: 'Filed', DONE: 'Done' };
    return <span className={`badge ${map[status]||'badge-gray'}`}>{lbl[status]||status}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link to="/clients" className="btn btn-ghost btn-sm">← Back</Link>
          <div>
            <h1 className="page-title">{client.name}</h1>
            <p className="page-subtitle">{client.email} {client.phone && `• ${client.phone}`}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '16px' }}>Client Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              {[['PAN', client.pan], ['GSTIN', client.gstin], ['Email', client.email], ['Phone', client.phone], ['Address', client.address]].map(([label, value]) => value ? (
                <div key={label}><span style={{ color: 'var(--gray-500)', fontSize: '12px' }}>{label}</span><div style={{ fontWeight: '500', marginTop: '2px' }}>{value}</div></div>
              ) : null)}
            </div>
          </div>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '16px' }}>Services</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {client.services?.map((s: any) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
                  <span className="badge badge-blue">{s.serviceType.replace(/_/g, ' ')}</span>
                  {s.rate && <span style={{ fontSize: '13px', color: 'var(--gray-600)' }}>₹{s.rate.toLocaleString()}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="tab-list">
            {['overview','tasks','documents','invoices','deadlines'].map(tab => (
              <div key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </div>
            ))}
          </div>

          {activeTab === 'tasks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {client.tasks?.length === 0 ? <div className="empty-state"><div>No tasks yet</div></div> :
                client.tasks?.map((t: any) => (
                  <div key={t.id} className="card" style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '15px' }}>{t.title}</div>
                        {t.description && <div style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '4px' }}>{t.description}</div>}
                        {t.dueDate && <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
                      </div>
                      {statusBadge(t.status)}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'documents' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {client.documents?.length === 0 ? <div className="empty-state"><div>No documents uploaded</div></div> :
                client.documents?.map((d: any) => (
                  <div key={d.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>📄</span>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '14px' }}>{d.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{d.docType} • {(d.fileSize / 1024).toFixed(0)} KB • {new Date(d.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <a href={`/api/documents/${d.id}/download`} className="btn btn-outline btn-sm">Download</a>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'invoices' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {client.invoices?.length === 0 ? <div className="empty-state"><div>No invoices yet</div></div> :
                client.invoices?.map((inv: any) => {
                  const statusMap: Record<string,string> = { DRAFT: 'badge-gray', SENT: 'badge-blue', PAID: 'badge-green', OVERDUE: 'badge-red', CANCELLED: 'badge-gray' };
                  return (
                    <div key={inv.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600' }}>{inv.invoiceNo}</div>
                        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Due: {new Date(inv.dueDate).toLocaleDateString()}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: '700', fontSize: '16px' }}>₹{inv.total.toLocaleString()}</span>
                        <span className={`badge ${statusMap[inv.status]}`}>{inv.status}</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {activeTab === 'deadlines' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {client.deadlines?.length === 0 ? <div className="empty-state"><div>No deadlines</div></div> :
                client.deadlines?.map((dl: any) => {
                  const days = Math.ceil((new Date(dl.dueDate).getTime() - Date.now()) / (1000*60*60*24));
                  return (
                    <div key={dl.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600' }}>{dl.title}</div>
                        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{new Date(dl.dueDate).toLocaleDateString()}</div>
                      </div>
                      <span className={`badge ${days < 0 ? 'badge-red' : days <= 3 ? 'badge-yellow' : 'badge-green'}`}>
                        {days < 0 ? 'Overdue' : days === 0 ? 'Today' : `${days}d left`}
                      </span>
                    </div>
                  );
                })}
            </div>
          )}

          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {[
                { label: 'Total Tasks', value: client._count?.tasks || 0, icon: '✅' },
                { label: 'Documents', value: client._count?.documents || 0, icon: '📁' },
                { label: 'Invoices', value: client._count?.invoices || 0, icon: '🧾' }
              ].map(item => (
                <div key={item.label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>{item.icon}</div>
                  <div style={{ fontSize: '28px', fontWeight: '700' }}>{item.value}</div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{item.label}</div>
                </div>
              ))}
              {client.notes && (
                <div className="card" style={{ gridColumn: '1/-1' }}>
                  <h4 style={{ fontWeight: '600', marginBottom: '8px' }}>Notes</h4>
                  <p style={{ fontSize: '14px', color: 'var(--gray-600)' }}>{client.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
