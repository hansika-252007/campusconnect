import React, { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { getAttendance, createAttendance, updateAttendance, deleteAttendance } from '../utils/api.js'

const EMPTY = { subject: '', totalClasses: '', attendedClasses: '' }

export default function Attendance() {
  const [records, setRecords]     = useState([])
  const [loading, setLoading]     = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [error, setError]         = useState('')
  const [saving, setSaving]       = useState(false)

  const fetch = async () => {
    try { const { data } = await getAttendance(); setRecords(data) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setError(''); setModalOpen(true) }
  const openEdit = (r) => { setEditing(r); setForm({ subject: r.subject, totalClasses: r.totalClasses, attendedClasses: r.attendedClasses }); setError(''); setModalOpen(true) }

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject || form.totalClasses === '' || form.attendedClasses === '') { setError('All fields are required.'); return }
    const total = parseInt(form.totalClasses), attended = parseInt(form.attendedClasses)
    if (isNaN(total) || isNaN(attended) || total < 0 || attended < 0) { setError('Classes must be non-negative numbers.'); return }
    if (attended > total) { setError('Attended cannot exceed total classes.'); return }
    setSaving(true)
    try {
      const payload = { subject: form.subject, totalClasses: total, attendedClasses: attended }
      editing ? await updateAttendance(editing._id, payload) : await createAttendance(payload)
      setModalOpen(false); fetch()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return
    try { await deleteAttendance(id); setRecords(records.filter((r) => r._id !== id)) }
    catch { alert('Failed to delete.') }
  }

  const getPct = (r) => r.totalClasses > 0 ? Math.round((r.attendedClasses / r.totalClasses) * 100) : 0

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const avg = records.length ? Math.round(records.reduce((a, r) => a + getPct(r), 0) / records.length) : 0

  return (
    <div>
      <div className="page-header">
        <div><h1>Attendance Tracker</h1><p>Keep track of your class attendance per subject</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Subject</button>
      </div>

      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { icon: '📊', value: `${avg}%`, label: 'Overall Attendance', color: avg >= 75 ? 'var(--success)' : avg >= 60 ? 'var(--warning)' : 'var(--danger)' },
          { icon: '📚', value: records.length, label: 'Total Subjects', color: 'var(--white)' },
          { icon: '✅', value: records.filter((r) => getPct(r) >= 75).length, label: 'Subjects ≥ 75%', color: 'var(--success)' },
          { icon: '⚠', value: records.filter((r) => getPct(r) < 75).length, label: 'Below 75%', color: 'var(--danger)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><div className="stat-value" style={{ color: s.color }}>{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {records.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No subjects added</h3><p>Click "Add Subject" to start tracking.</p></div>
          : <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Subject</th><th>Attended</th><th>Total</th><th>Percentage</th><th>Progress</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {records.map((r) => {
                    const pct = getPct(r)
                    const barClass = pct >= 75 ? 'progress-green' : pct >= 60 ? 'progress-yellow' : 'progress-red'
                    const badgeClass = pct >= 75 ? 'badge-success' : pct >= 60 ? 'badge-warning' : 'badge-danger'
                    return (
                      <tr key={r._id}>
                        <td style={{ color: 'var(--white)', fontWeight: 500 }}>{r.subject}</td>
                        <td>{r.attendedClasses}</td>
                        <td>{r.totalClasses}</td>
                        <td style={{ fontWeight: 600, color: pct >= 75 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)' }}>{pct}%</td>
                        <td style={{ minWidth: 120 }}><div className="progress-bar-wrapper"><div className={`progress-bar-fill ${barClass}`} style={{ width: `${pct}%` }} /></div></td>
                        <td><span className={`badge ${badgeClass}`}>{pct >= 75 ? 'Good' : pct >= 60 ? 'Low' : 'Critical'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn-icon" onClick={() => openEdit(r)}>✏</button>
                            <button className="btn-icon danger" onClick={() => handleDelete(r._id)}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
        }
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Subject' : 'Add Subject'}
        actions={<><button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Subject'}</button></>}>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group"><label className="form-label">Subject Name *</label><input name="subject" type="text" className="form-input" placeholder="e.g. Data Structures" value={form.subject} onChange={handleChange} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Total Classes *</label><input name="totalClasses" type="number" min="0" className="form-input" placeholder="e.g. 40" value={form.totalClasses} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Attended Classes *</label><input name="attendedClasses" type="number" min="0" className="form-input" placeholder="e.g. 35" value={form.attendedClasses} onChange={handleChange} /></div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
