import React, { useState, useEffect } from 'react';
import api from '../api';

const COLUMNS = [
  { key: 'DOCUMENTS_PENDING', label: 'Docs Pending', color: '#f59e0b', bg: '#fef3c7' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#3b82f6', bg: '#dbeafe' },
  { key: 'UNDER_REVIEW', label: 'Under Review', color: '#7c3aed', bg: '#f3e8ff' },
  { key: 'FILED', label: 'Filed', color: '#16a34a', bg: '#dcfce7' },
  { key: 'DONE', label: 'Done', color: '#6b7280', bg: '#f3f4f6' }
];

export default function TaskBoardPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', clientId: '', serviceType: 'GST_FILING', priority: 'MEDIUM', dueDate: '' });
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<any>(null);

  const load = async () => {
    try {
      const [tasksRes, clientsRes] = await Promise.all([api.get('/tasks'), api.get('/clients')]);
      setTasks(tasksRes.data);
      setClients(clientsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/tasks', form);
      setShowModal(false);
      setForm({ title: '', description: '', clientId: '', serviceType: 'GST_FILING', priority: 'MEDIUM', dueDate: '' });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      load();
    } catch (e) { console.error(e); }
  };

  const priorityColor: Record<string,string> = { HIGH: '#dc2626', MEDIUM: '#d97706', LOW: '#16a34a' };
  const serviceLabels: Record<string,string> = { GST_FILING: 'GST', ITR: 'ITR', TDS: 'TDS', AUDIT: 'Audit', ROC: 'ROC', COMPLIANCE: 'Compliance', OTHER: 'Other' };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Task Board</h1>
          <p className="page-subtitle">{tasks.length} total tasks across all stages</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Task</button>
      </div>

      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="kanban-column">
              <div className="kanban-header">
                <span className="kanban-title" style={{ color: col.color }}>{col.label}</span>
                <span className="kanban-count" style={{ background: col.bg, color: col.color }}>{colTasks.length}</span>
              </div>
              {colTasks.map(task => (
                <div key={task.id} className="kanban-card" onClick={() => setSelected(task)}>
                  <div className="kanban-card-title">{task.title}</div>
                  <div className="kanban-card-client">👤 {task.client?.name}</div>
                  <div className="kanban-card-footer">
                    <span className="badge badge-blue" style={{ fontSize: '10px' }}>{serviceLabels[task.serviceType] || task.serviceType}</span>
                    <span style={{ fontSize: '11px', color: priorityColor[task.priority], fontWeight: '600' }}>{task.priority}</span>
                  </div>
                  {task.dueDate && (
                    <div style={{ fontSize: '11px', color: new Date(task.dueDate) < new Date() ? '#dc2626' : 'var(--gray-400)', marginTop: '6px' }}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Task</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Task Title *</label>
                  <input className="form-input" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} required />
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
                    <label className="form-label">Service Type</label>
                    <select className="form-select" value={form.serviceType} onChange={e => setForm(f => ({...f, serviceType: e.target.value}))}>
                      {['GST_FILING','ITR','TDS','AUDIT','ROC','COMPLIANCE','OTHER'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))}>
                      <option value="HIGH">High</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="LOW">Low</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({...f, dueDate: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selected.title}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--gray-600)', marginBottom: '16px' }}>{selected.description || 'No description'}</p>
              <div style={{ marginBottom: '16px' }}>
                <strong>Client:</strong> {selected.client?.name}
                {selected.assignee && <> &nbsp;|&nbsp; <strong>Assignee:</strong> {selected.assignee.name}</>}
              </div>
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select className="form-select" value={selected.status} onChange={e => { handleStatusChange(selected.id, e.target.value); setSelected(null); }}>
                  {COLUMNS.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
