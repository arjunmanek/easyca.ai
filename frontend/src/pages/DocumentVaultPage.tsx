import React, { useState, useEffect, useRef } from 'react';
import api from '../api';

const DOC_TYPES = ['Form 16', 'Bank Statement', 'Invoice', 'GST Return', 'ITR', 'Balance Sheet', 'P&L Statement', 'Audit Report', 'TDS Certificate', 'Other'];

export default function DocumentVaultPage() {
  const [docs, setDocs] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', clientId: '', docType: 'Other', description: '' });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const [docsRes, clientsRes] = await Promise.all([
        api.get('/documents', { params: { search: search || undefined } }),
        api.get('/clients')
      ]);
      setDocs(docsRes.data);
      setClients(clientsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !form.clientId) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('name', form.name || file.name);
      fd.append('clientId', form.clientId);
      fd.append('docType', form.docType);
      fd.append('description', form.description);
      await api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowModal(false);
      setFile(null);
      setForm({ name: '', clientId: '', docType: 'Other', description: '' });
      load();
    } catch (e) { console.error(e); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this document?')) return;
    try { await api.delete(`/documents/${id}`); load(); } catch (e) { console.error(e); }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType?.includes('pdf')) return '📕';
    if (mimeType?.includes('image')) return '🖼️';
    if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) return '📊';
    if (mimeType?.includes('word')) return '📝';
    return '📄';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Document Vault</h1>
          <p className="page-subtitle">Secure document storage for all your clients</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Upload Document</button>
      </div>

      <div className="card" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: 'var(--gray-400)' }}>🔍</span>
        <input style={{ border: 'none', outline: 'none', fontSize: '14px', flex: 1 }} placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Client</th>
              <th>Type</th>
              <th>Size</th>
              <th>Uploaded</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
            ) : docs.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-400)' }}>No documents found</td></tr>
            ) : docs.map(doc => (
              <tr key={doc.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{getFileIcon(doc.mimeType)}</span>
                    <div>
                      <div style={{ fontWeight: '600' }}>{doc.name}</div>
                      {doc.description && <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{doc.description}</div>}
                    </div>
                  </div>
                </td>
                <td style={{ fontSize: '14px' }}>{doc.client?.name}</td>
                <td><span className="badge badge-blue">{doc.docType}</span></td>
                <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{(doc.fileSize / 1024).toFixed(0)} KB</td>
                <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{new Date(doc.createdAt).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a href={`/api/documents/${doc.id}/download`} className="btn btn-outline btn-sm">Download</a>
                    <button onClick={() => handleDelete(doc.id)} className="btn btn-danger btn-sm">Delete</button>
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
              <h2 className="modal-title">Upload Document</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ border: '2px dashed var(--gray-300)', borderRadius: '8px', padding: '32px', textAlign: 'center', cursor: 'pointer' }} onClick={() => fileRef.current?.click()}>
                  {file ? (
                    <div><span style={{ fontSize: '24px' }}>✅</span><div style={{ marginTop: '8px', fontWeight: '600' }}>{file.name}</div><div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{(file.size / 1024).toFixed(0)} KB</div></div>
                  ) : (
                    <div><span style={{ fontSize: '32px' }}>📁</span><div style={{ marginTop: '8px', fontWeight: '600' }}>Click to select file</div><div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>PDF, Word, Excel, Images (max 50MB)</div></div>
                  )}
                  <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={e => { setFile(e.target.files?.[0] || null); setForm(f => ({...f, name: e.target.files?.[0]?.name || ''})); }} accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.txt,.csv" />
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
                    <label className="form-label">Document Name</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Auto-filled from filename" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Document Type</label>
                    <select className="form-select" value={form.docType} onChange={e => setForm(f => ({...f, docType: e.target.value}))}>
                      {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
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
                <button type="submit" className="btn btn-primary" disabled={uploading || !file || !form.clientId}>{uploading ? 'Uploading...' : 'Upload'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
