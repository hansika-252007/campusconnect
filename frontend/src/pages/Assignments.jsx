import React, { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { getAssignments, createAssignment, updateAssignment, deleteAssignment } from '../utils/api.js'

const EMPTY = { title: '', subject: '', description: '', deadline: '', status: 'Pending', priority: 'Medium' }
const STATUSES = ['Pending', 'In Progress', 'Completed']
const PRIORITIES = ['Low', 'Medium', 'High']

export default function Assignments() {
  const [items, setItems]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [error, setError]         = useState('')
  const [saving, setSaving]       = useState(false)
  const [filter, setFilter]       = useState('All')

  const fetch = async () => {
    try { const { data } = await getAssignments(); setItems(data) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const today = () => new Date().toISOString().slice(0, 10)

  const openAdd  = () => { setEditing(null); setForm({ ...EMPTY, deadline: today() }); setError(''); setModalOpen(true) }
  const openEdit = (item) => { setEditing(item); setForm({ title: item.title, subject: item.subject, description: item.description || '', deadline: item.deadline?.slice(0, 10) || '', status: item.status, priority: item.priority }); setError(''); setModalOpen(true) }

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.subject || !form.deadline) { setError('Title, subject, and deadline are required.'); return }
    setSaving(true)
    try {
      editing ? await updateAssignment(editing._id, form) : await createAssignment(form)
      setModalOpen(false); fetch()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment?')) return
    try { await deleteAssignment(id); setItems(items.filter((i) => i._id !== id)) }
    catch { alert('Failed to delete.') }
  }

  const handleStatus = async (item, status) => {
    try { await updateAssignment(item._id, { ...item, status }); setItems(items.map((i) => i._id === item._id ? { ...i, status } : i)) }
    catch (err) { console.error(err) }
  }

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const filtered = filter === 'All' ? items : items.filter((i) => i.status === filter)
  const counts = { All: items.length, Pending: 0, 'In Progress': 0, Completed: 0 }
  items.forEach((i) => { if (counts[i.status] !== undefined) counts[i.status]++ })

  return (
    <div>
      <div className="page-header">
        <div><h1>Assignment Manager</h1><p>Track all your assignments and their deadlines</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Assignment</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['All', 'Pending', 'In Progress', 'Completed'].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
            {f} <span style={{ opacity: 0.6, marginLeft: 4 }}>({counts[f]})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="card"><div className="empty-state"><div className="empty-state-icon">📝</div><h3>No assignments found</h3><p>Click "Add Assignment" to get started.</p></div></div>
        : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {filtered.map((item) => {
              const days = Math.ceil((new Date(item.deadline) - new Date()) / 86400000)
              const dl = days < 0 ? { cls: 'badge-danger', label: 'Overdue' } : days === 0 ? { cls: 'badge-warning', label: 'Due today' } : days <= 2 ? { cls: 'badge-warning', label: `${days}d left` } : { cls: 'badge-info', label: `${days}d left` }
              const priorityBadge = item.priority === 'High' ? 'badge-danger' : item.priority === 'Medium' ? 'badge-warning' : 'badge-neutral'
              return (
                <div key={item._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span className={`badge ${priorityBadge}`}>{item.priority}</span>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn-icon" onClick={() => openEdit(item)}>✏</button>
                      <button className="btn-icon danger" onClick={() => handleDelete(item._id)}>🗑</button>
                    </div>
                  </div>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--white)', marginBottom: '0.25rem' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{item.subject}</p>
                  {item.description && <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.5 }}>{item.description}</p>}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <span className={`badge ${dl.cls}`} style={{ fontSize: '0.7375rem' }}>
                      📅 {new Date(item.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {dl.label}
                    </span>
                    <select className="form-select" style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} value={item.status} onChange={(e) => handleStatus(item, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )
            })}
          </div>
      }

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Assignment' : 'Add Assignment'}
        actions={<><button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Assignment'}</button></>}>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group"><label className="form-label">Title *</label><input name="title" type="text" className="form-input" placeholder="Assignment title" value={form.title} onChange={handleChange} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Subject *</label><input name="subject" type="text" className="form-input" placeholder="Subject name" value={form.subject} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Deadline *</label><input name="deadline" type="date" className="form-input" value={form.deadline} onChange={handleChange} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Priority</label><select name="priority" className="form-select" value={form.priority} onChange={handleChange}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Status</label><select name="status" className="form-select" value={form.status} onChange={handleChange}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea name="description" className="form-textarea" placeholder="Optional description..." value={form.description} onChange={handleChange} /></div>
        </form>
      </Modal>
    </div>
  )
}
