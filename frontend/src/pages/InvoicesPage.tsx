import React, { useState, useEffect } from 'react';
import api from '../api';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ clientId: '', dueDate: '', notes: '', tax: '0', items: [{ description: '', quantity: 1, rate: 0, serviceType: 'GST_FILING' }] });
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    try {
      const [invRes, clRes] = await Promise.all([api.get('/invoices'), api.get('/clients')]);
      setInvoices(invRes.data);
      setClients(clRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { description: '', quantity: 1, rate: 0, serviceType: 'GST_FILING' }] }));
  const removeItem = (i: number) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const updateItem = (i: number, field: string, value: any) => {
    setForm(f => ({ ...f, items: f.items.map((item, idx) => idx === i ? { ...item, [field]: value } : item) }));
  };

  const subtotal = form.items.reduce((s, i) => s + (i.quantity * i.rate), 0);
  const taxAmt = subtotal * (parseFloat(form.tax) / 100);
  const total = subtotal + taxAmt;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/invoices', { ...form, tax: taxAmt, items: form.items });
      setShowModal(false);
      setForm({ clientId: '', dueDate: '', notes: '', tax: '0', items: [{ description: '', quantity: 1, rate: 0, serviceType: 'GST_FILING' }] });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try { await api.patch(`/invoices/${id}/status`, { status }); load(); } catch (e) { console.error(e); }
  };

  const statusBadge: Record<string,string> = { DRAFT: 'badge-gray', SENT: 'badge-blue', PAID: 'badge-green', OVERDUE: 'badge-red', CANCELLED: 'badge-gray' };
  const filteredInvoices = statusFilter === 'all' ? invoices : invoices.filter(i => i.status === statusFilter.toUpperCase());

  const totalRevenue = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + i.total, 0);
  const pending = invoices.filter(i => ['SENT','OVERDUE'].includes(i.status)).reduce((s, i) => s + i.total, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Invoices & Billing</h1>
          <p className="page-subtitle">Manage invoices and track payments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Invoice</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '24px' }}>
        <div className="stat-card"><div className="stat-icon" style={{ background: '#dcfce7' }}>💰</div><div><div className="stat-value">₹{totalRevenue.toLocaleString('en-IN')}</div><div className="stat-label">Total Collected</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: '#fef3c7' }}>⏳</div><div><div className="stat-value">₹{pending.toLocaleString('en-IN')}</div><div className="stat-label">Pending Collection</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: '#dbeafe' }}>🧾</div><div><div className="stat-value">{invoices.length}</div><div className="stat-label">Total Invoices</div></div></div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['all','draft','sent','paid','overdue'].map(s => (
          <button key={s} className={`btn ${statusFilter === s ? 'btn-primary' : 'btn-outline'} btn-sm`} onClick={() => setStatusFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead><tr><th>Invoice #</th><th>Client</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? (<tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>)
              : filteredInvoices.length === 0 ? (<tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No invoices found</td></tr>)
              : filteredInvoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontWeight: '600' }}>{inv.invoiceNo}</td>
                  <td>{inv.client?.name}</td>
                  <td style={{ fontSize: '13px', color: new Date(inv.dueDate) < new Date() && inv.status !== 'PAID' ? 'var(--danger)' : 'var(--gray-600)' }}>
                    {new Date(inv.dueDate).toLocaleDateString('en-IN')}
                  </td>
                  <td style={{ fontWeight: '700' }}>₹{inv.total.toLocaleString('en-IN')}</td>
                  <td><span className={`badge ${statusBadge[inv.status]}`}>{inv.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {inv.status === 'DRAFT' && <button onClick={() => handleStatusChange(inv.id, 'SENT')} className="btn btn-secondary btn-sm">Send</button>}
                      {inv.status === 'SENT' && <button onClick={() => handleStatusChange(inv.id, 'PAID')} className="btn btn-accent btn-sm">Mark Paid</button>}
                      {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && (
                        <button onClick={() => handleStatusChange(inv.id, 'CANCELLED')} className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}>Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create Invoice</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Client *</label>
                    <select className="form-select" value={form.clientId} onChange={e => setForm(f => ({...f, clientId: e.target.value}))} required>
                      <option value="">Select client...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date *</label>
                    <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({...f, dueDate: e.target.value}))} required />
                  </div>
                </div>

                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '12px' }}>Line Items</div>
                  {form.items.map((item, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 80px 100px auto', gap: '8px', marginBottom: '8px', alignItems: 'end' }}>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input className="form-input" placeholder="Description" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} required />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input type="number" className="form-input" placeholder="Qty" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseFloat(e.target.value))} min="0.1" step="0.5" />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input type="number" className="form-input" placeholder="Rate ₹" value={item.rate} onChange={e => updateItem(i, 'rate', parseFloat(e.target.value))} min="0" />
                      </div>
                      <button type="button" onClick={() => removeItem(i)} className="btn btn-ghost btn-icon" style={{ color: 'var(--danger)' }} disabled={form.items.length === 1}>✕</button>
                    </div>
                  ))}
                  <button type="button" onClick={addItem} className="btn btn-outline btn-sm">+ Add Item</button>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '14px' }}>GST/Tax %: </span>
                  <input type="number" className="form-input" style={{ width: '80px' }} value={form.tax} onChange={e => setForm(f => ({...f, tax: e.target.value}))} min="0" max="100" />
                </div>

                <div style={{ background: 'var(--gray-50)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}><span>Subtotal:</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}><span>Tax ({form.tax}%):</span><span>₹{taxAmt.toLocaleString('en-IN')}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '16px', borderTop: '1px solid var(--gray-200)', paddingTop: '8px' }}><span>Total:</span><span>₹{total.toLocaleString('en-IN')}</span></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Invoice'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
