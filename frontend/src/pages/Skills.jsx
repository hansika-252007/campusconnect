import React, { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { getSkills, createSkill, updateSkill, deleteSkill } from '../utils/api.js'

const EMPTY = { name: '', category: 'Technical', proficiency: 0, targetProficiency: 100, notes: '' }
const CATEGORIES = ['Technical', 'Soft Skills', 'Language', 'Tool', 'Other']
const CAT_ICONS  = { Technical: '💻', 'Soft Skills': '🤝', Language: '🗣', Tool: '🔧', Other: '⭐' }

export default function Skills() {
  const [items, setItems]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [error, setError]         = useState('')
  const [saving, setSaving]       = useState(false)
  const [activecat, setActivecat] = useState('All')

  const fetchAll = async () => {
    try { const { data } = await getSkills(); setItems(data) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setError(''); setModalOpen(true) }
  const openEdit = (item) => { setEditing(item); setForm({ name: item.name, category: item.category, proficiency: item.proficiency, targetProficiency: item.targetProficiency, notes: item.notes || '' }); setError(''); setModalOpen(true) }

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) { setError('Skill name is required.'); return }
    const prof = parseInt(form.proficiency), target = parseInt(form.targetProficiency)
    if (isNaN(prof) || prof < 0 || prof > 100) { setError('Proficiency must be 0–100.'); return }
    if (isNaN(target) || target < 0 || target > 100) { setError('Target must be 0–100.'); return }
    setSaving(true)
    try {
      const payload = { ...form, proficiency: prof, targetProficiency: target }
      editing ? await updateSkill(editing._id, payload) : await createSkill(payload)
      setModalOpen(false); fetchAll()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill?')) return
    try { await deleteSkill(id); setItems(items.filter((i) => i._id !== id)) }
    catch { alert('Failed to delete.') }
  }

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const filtered = activecat === 'All' ? items : items.filter((i) => i.category === activecat)
  const avg = items.length ? Math.round(items.reduce((a, s) => a + s.proficiency, 0) / items.length) : 0

  return (
    <div>
      <div className="page-header">
        <div><h1>Skill Progress Tracker</h1><p>Monitor and improve your skill proficiencies</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Skill</button>
      </div>

      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { icon: '🎯', value: items.length, label: 'Total Skills', color: 'var(--white)' },
          { icon: '📈', value: `${avg}%`, label: 'Avg. Proficiency', color: 'var(--success)' },
          { icon: '💻', value: items.filter((i) => i.category === 'Technical').length, label: 'Technical Skills', color: 'var(--info)' },
          { icon: '🏆', value: items.filter((i) => i.proficiency >= 80).length, label: 'Expert Level (≥80%)', color: 'var(--warning)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><div className="stat-value" style={{ color: s.color }}>{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} className={`btn btn-sm ${activecat === c ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActivecat(c)}>
            {CAT_ICONS[c] || '📂'} {c}
          </button>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="card"><div className="empty-state"><div className="empty-state-icon">🎯</div><h3>No skills tracked</h3><p>Add skills to monitor your progress.</p></div></div>
        : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {filtered.map((item) => {
              const pct = item.proficiency
              const barColor = pct >= 80 ? 'progress-green' : pct >= 50 ? 'progress-blue' : 'progress-yellow'
              const gap = item.targetProficiency - pct
              return (
                <div key={item._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.25rem' }}>{CAT_ICONS[item.category] || '⭐'}</span>
                      <div>
                        <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--white)' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.category}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn-icon" onClick={() => openEdit(item)}>✏</button>
                      <button className="btn-icon danger" onClick={() => handleDelete(item._id)}>🗑</button>
                    </div>
                  </div>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Proficiency</span>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--white)' }}>{pct}%</span>
                    </div>
                    <div className="progress-bar-wrapper" style={{ height: 8 }}>
                      <div className={`progress-bar-fill ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Target: {item.targetProficiency}%
                      {gap > 0 ? <span style={{ color: 'var(--info)' }}> · {gap}% to go</span> : <span style={{ color: 'var(--success)' }}> · Target met!</span>}
                    </span>
                    <span className={`badge ${pct >= 80 ? 'badge-success' : pct >= 50 ? 'badge-info' : 'badge-warning'}`}>
                      {pct >= 80 ? 'Expert' : pct >= 50 ? 'Intermediate' : 'Beginner'}
                    </span>
                  </div>
                  {item.notes && <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>{item.notes}</p>}
                </div>
              )
            })}
          </div>
      }

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Skill' : 'Add Skill'}
        actions={<><button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Skill'}</button></>}>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Skill Name *</label><input name="name" type="text" className="form-input" placeholder="e.g. React.js" value={form.name} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Category</label><select name="category" className="form-select" value={form.category} onChange={handleChange}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Current Proficiency (0–100)</label><input name="proficiency" type="number" min="0" max="100" className="form-input" value={form.proficiency} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Target Proficiency (0–100)</label><input name="targetProficiency" type="number" min="0" max="100" className="form-input" value={form.targetProficiency} onChange={handleChange} /></div>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><textarea name="notes" className="form-textarea" placeholder="Resources, goals, comments..." value={form.notes} onChange={handleChange} /></div>
        </form>
      </Modal>
    </div>
  )
}
