import React, { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { getPlacements, createPlacement, updatePlacement, deletePlacement } from '../utils/api.js'

const EMPTY = { company: '', role: '', appliedDate: '', status: 'Applied', notes: '', ctc: '', location: '' }
const STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offer Received', 'Rejected', 'Withdrawn']
const STATUS_BADGE = { 'Applied': 'badge-info', 'Shortlisted': 'badge-warning', 'Interview Scheduled': 'badge-warning', 'Offer Received': 'badge-success', 'Rejected': 'badge-danger', 'Withdrawn': 'badge-neutral' }

export default function Placements() {
  const [items, setItems]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [error, setError]         = useState('')
  const [saving, setSaving]       = useState(false)
  const [filter, setFilter]       = useState('All')

  const fetchAll = async () => {
    try { const { data } = await getPlacements(); setItems(data) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const openAdd  = () => { setEditing(null); setForm({ ...EMPTY, appliedDate: new Date().toISOString().slice(0, 10) }); setError(''); setModalOpen(true) }
  const openEdit = (item) => { setEditing(item); setForm({ company: item.company, role: item.role, appliedDate: item.appliedDate?.slice(0, 10) || '', status: item.status, notes: item.notes || '', ctc: item.ctc || '', location: item.location || '' }); setError(''); setModalOpen(true) }

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.company || !form.role) { setError('Company and role are required.'); return }
    setSaving(true)
    try {
      editing ? await updatePlacement(editing._id, form) : await createPlacement(form)
      setModalOpen(false); fetchAll()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return
    try { await deletePlacement(id); setItems(items.filter((i) => i._id !== id)) }
    catch { alert('Failed to delete.') }
  }

  const handleStatusChange = async (item, status) => {
    try { await updatePlacement(item._id, { ...item, status }); setItems(items.map((i) => i._id === item._id ? { ...i, status } : i)) }
    catch (err) { console.error(err) }
  }

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const filtered = filter === 'All' ? items : items.filter((i) => i.status === filter)
  const offers   = items.filter((i) => i.status === 'Offer Received').length
  const active   = items.filter((i) => !['Rejected', 'Withdrawn'].includes(i.status)).length
  const interviews = items.filter((i) => i.status === 'Interview Scheduled').length

  return (
    <div>
      <div className="page-header">
        <div><h1>Placement Tracker</h1><p>Manage and monitor all your job applications</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Application</button>
      </div>

      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { icon: '📨', value: items.length,  label: 'Total Applied',          color: 'var(--white)' },
          { icon: '⚡', value: active,         label: 'Active Applications',    color: 'var(--info)' },
          { icon: '📅', value: interviews,     label: 'Interviews Scheduled',   color: 'var(--warning)' },
          { icon: '🎉', value: offers,         label: 'Offers Received',        color: 'var(--success)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><div className="stat-value" style={{ color: s.color }}>{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['All', ...STATUSES].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">💼</div><h3>No applications found</h3><p>Start tracking your placement applications.</p></div>
          : <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Company</th><th>Role</th><th>Location</th><th>CTC</th><th>Applied</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item._id}>
                      <td style={{ color: 'var(--white)', fontWeight: 500 }}>{item.company}</td>
                      <td>{item.role}</td>
                      <td>{item.location || '—'}</td>
                      <td>{item.ctc || '—'}</td>
                      <td>{item.appliedDate ? new Date(item.appliedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</td>
                      <td>
                        <select className="form-select" style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} value={item.status} onChange={(e) => handleStatusChange(item, e.target.value)}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn-icon" onClick={() => openEdit(item)}>✏</button>
                          <button className="btn-icon danger" onClick={() => handleDelete(item._id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Application' : 'Add Application'}
        actions={<><button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Application'}</button></>}>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Company *</label><input name="company" type="text" className="form-input" placeholder="e.g. Google" value={form.company} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Role *</label><input name="role" type="text" className="form-input" placeholder="e.g. SDE Intern" value={form.role} onChange={handleChange} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Location</label><input name="location" type="text" className="form-input" placeholder="e.g. Bangalore" value={form.location} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">CTC / Stipend</label><input name="ctc" type="text" className="form-input" placeholder="e.g. ₹12 LPA" value={form.ctc} onChange={handleChange} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Applied Date</label><input name="appliedDate" type="date" className="form-input" value={form.appliedDate} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Status</label><select name="status" className="form-select" value={form.status} onChange={handleChange}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><textarea name="notes" className="form-textarea" placeholder="Interview rounds, contacts, preparation notes..." value={form.notes} onChange={handleChange} /></div>
        </form>
      </Modal>
    </div>
  )
}
