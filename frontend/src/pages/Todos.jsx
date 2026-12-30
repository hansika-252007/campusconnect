import React, { useEffect, useState } from 'react'
import { getTodos, createTodo, updateTodo, deleteTodo } from '../utils/api.js'

const PRIORITIES = ['Low', 'Medium', 'High']

export default function Todos() {
  const [todos, setTodos]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [newText, setNewText]     = useState('')
  const [newPriority, setNewPriority] = useState('Medium')
  const [adding, setAdding]       = useState(false)
  const [error, setError]         = useState('')
  const [filter, setFilter]       = useState('All')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText]   = useState('')

  const fetchAll = async () => {
    try { const { data } = await getTodos(); setTodos(data) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newText.trim()) { setError('Please enter a task.'); return }
    setAdding(true); setError('')
    try {
      const { data } = await createTodo({ text: newText.trim(), priority: newPriority, date: new Date() })
      setTodos([data, ...todos]); setNewText(''); setNewPriority('Medium')
    } catch (err) { setError(err.response?.data?.message || 'Failed to add task.') }
    finally { setAdding(false) }
  }

  const handleToggle = async (todo) => {
    try { const { data } = await updateTodo(todo._id, { completed: !todo.completed }); setTodos(todos.map((t) => t._id === todo._id ? data : t)) }
    catch (err) { console.error(err) }
  }

  const handleDelete = async (id) => {
    try { await deleteTodo(id); setTodos(todos.filter((t) => t._id !== id)) }
    catch { alert('Failed to delete task.') }
  }

  const saveEdit = async (todo) => {
    if (!editText.trim()) return
    try { const { data } = await updateTodo(todo._id, { text: editText.trim() }); setTodos(todos.map((t) => t._id === todo._id ? data : t)); setEditingId(null) }
    catch (err) { console.error(err) }
  }

  const handlePriorityChange = async (todo, priority) => {
    try { const { data } = await updateTodo(todo._id, { priority }); setTodos(todos.map((t) => t._id === todo._id ? data : t)) }
    catch (err) { console.error(err) }
  }

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const filtered =
    filter === 'Active'    ? todos.filter((t) => !t.completed) :
    filter === 'Completed' ? todos.filter((t) => t.completed) :
    ['High', 'Medium', 'Low'].includes(filter) ? todos.filter((t) => t.priority === filter) :
    todos

  const completed = todos.filter((t) => t.completed).length
  const pct = todos.length ? Math.round((completed / todos.length) * 100) : 0

  return (
    <div>
      <div className="page-header">
        <div><h1>Daily To-Do List</h1><p>Stay organised and productive every day</p></div>
      </div>

      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { icon: '📋', value: todos.length,           label: 'Total Tasks',      color: 'var(--white)' },
          { icon: '⏳', value: todos.length - completed, label: 'Remaining',        color: 'var(--info)' },
          { icon: '✅', value: completed,               label: 'Completed',         color: 'var(--success)' },
          { icon: '📊', value: `${pct}%`,               label: 'Completion Rate',   color: 'var(--success)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><div className="stat-value" style={{ color: s.color }}>{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* Add Task */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title" style={{ marginBottom: '1rem' }}>Add New Task</div>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleAdd}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input type="text" className="form-input" placeholder="What do you need to do today?"
              value={newText} onChange={(e) => { setNewText(e.target.value); setError('') }} style={{ flex: 1, minWidth: 200 }} />
            <select className="form-select" value={newPriority} onChange={(e) => setNewPriority(e.target.value)} style={{ width: 120 }}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
            <button type="submit" className="btn btn-primary" disabled={adding}>{adding ? 'Adding...' : '+ Add Task'}</button>
          </div>
        </form>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {['All', 'Active', 'Completed', 'High', 'Medium', 'Low'].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Progress bar */}
      {todos.length > 0 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <span>Overall Progress</span><span>{completed}/{todos.length} tasks done</span>
          </div>
          <div className="progress-bar-wrapper" style={{ height: 8 }}>
            <div className="progress-bar-fill progress-green" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {/* List */}
      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">✅</div><h3>No tasks here</h3><p>{filter !== 'All' ? `No ${filter.toLowerCase()} tasks found.` : 'Add a task above to get started.'}</p></div>
          : filtered.map((todo, index) => (
              <div key={todo._id} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem 1.25rem', borderBottom: index < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <button onClick={() => handleToggle(todo)} style={{ width: 20, height: 20, borderRadius: 5, border: `1.5px solid ${todo.completed ? 'var(--success)' : 'var(--border-light)'}`, background: todo.completed ? 'var(--success)' : 'transparent', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {todo.completed && <span style={{ fontSize: '0.625rem', color: 'var(--black)', fontWeight: 800 }}>✓</span>}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {editingId === todo._id
                    ? <input type="text" className="form-input" value={editText} onChange={(e) => setEditText(e.target.value)} onBlur={() => saveEdit(todo)} onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(todo); if (e.key === 'Escape') setEditingId(null) }} autoFocus style={{ padding: '0.3rem 0.6rem', fontSize: '0.875rem' }} />
                    : <span style={{ fontSize: '0.875rem', color: todo.completed ? 'var(--text-muted)' : 'var(--text-secondary)', textDecoration: todo.completed ? 'line-through' : 'none', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{todo.text}</span>
                  }
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(todo.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
                <select className="form-select" value={todo.priority} onChange={(e) => handlePriorityChange(todo, e.target.value)} style={{ width: 90, padding: '0.25rem 0.4rem', fontSize: '0.75rem' }}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                  <button className="btn-icon" onClick={() => { setEditingId(todo._id); setEditText(todo.text) }}>✏</button>
                  <button className="btn-icon danger" onClick={() => handleDelete(todo._id)}>🗑</button>
                </div>
              </div>
            ))
        }
      </div>
    </div>
  )
}
