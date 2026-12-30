import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getAttendance, getAssignments, getPlacements, getSkills, getTodos } from '../utils/api.js'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ attendance: [], assignments: [], placements: [], skills: [], todos: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [att, asg, pla, skl, tod] = await Promise.all([
          getAttendance(), getAssignments(), getPlacements(), getSkills(), getTodos()
        ])
        setStats({ attendance: att.data, assignments: asg.data, placements: pla.data, skills: skl.data, todos: tod.data })
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>

  const avgAttendance = stats.attendance.length
    ? Math.round(stats.attendance.reduce((acc, r) => acc + (r.totalClasses > 0 ? (r.attendedClasses / r.totalClasses) * 100 : 0), 0) / stats.attendance.length)
    : 0

  const pendingAssignments = stats.assignments.filter((a) => a.status !== 'Completed')
  const overdueAssignments = pendingAssignments.filter((a) => new Date(a.deadline) < new Date())
  const upcomingAssignments = pendingAssignments.filter((a) => new Date(a.deadline) >= new Date()).slice(0, 4)
  const activeApplications = stats.placements.filter((p) => !['Rejected', 'Withdrawn'].includes(p.status)).length
  const avgSkill = stats.skills.length ? Math.round(stats.skills.reduce((a, s) => a + s.proficiency, 0) / stats.skills.length) : 0
  const todayTodos = stats.todos.filter((t) => new Date(t.date).toDateString() === new Date().toDateString())
  const completedToday = todayTodos.filter((t) => t.completed).length

  const statCards = [
    { icon: '📋', value: `${avgAttendance}%`, label: 'Avg. Attendance', color: avgAttendance >= 75 ? 'var(--success)' : avgAttendance >= 60 ? 'var(--warning)' : 'var(--danger)' },
    { icon: '📝', value: pendingAssignments.length, label: 'Pending Assignments', color: 'var(--info)' },
    { icon: '💼', value: activeApplications, label: 'Active Applications', color: 'var(--white)' },
    { icon: '🎯', value: `${avgSkill}%`, label: 'Avg. Skill Level', color: 'var(--success)' },
  ]

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.02em' }}>
          Good {getTimeOfDay()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {user?.department && `${user.department} · `}{user?.year && `${user.year} · `}
          {user?.rollNumber && `Roll No. ${user.rollNumber}`}
        </p>
      </div>

      <div className="stat-grid">
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>

        {/* Upcoming Assignments */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Upcoming Assignments</div>
              {overdueAssignments.length > 0 && <div className="card-subtitle" style={{ color: 'var(--danger)' }}>{overdueAssignments.length} overdue</div>}
            </div>
            <Link to="/assignments" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {upcomingAssignments.length === 0
            ? <div className="empty-state" style={{ padding: '2rem 1rem' }}><div className="empty-state-icon">📝</div><p>No upcoming assignments</p></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {upcomingAssignments.map((a) => {
                  const dl = getDeadlineBadge(a.deadline)
                  return (
                    <div key={a._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--white)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.subject}</div>
                      </div>
                      <span className={`badge ${dl.cls}`}>{dl.label}</span>
                    </div>
                  )
                })}
              </div>
          }
        </div>

        {/* Attendance */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Attendance Summary</div>
            <Link to="/attendance" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {stats.attendance.length === 0
            ? <div className="empty-state" style={{ padding: '2rem 1rem' }}><div className="empty-state-icon">📋</div><p>No subjects added yet</p></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {stats.attendance.slice(0, 4).map((r) => {
                  const pct = r.totalClasses > 0 ? Math.round((r.attendedClasses / r.totalClasses) * 100) : 0
                  const barColor = pct >= 75 ? 'progress-green' : pct >= 60 ? 'progress-yellow' : 'progress-red'
                  return (
                    <div key={r._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{r.subject}</span>
                        <span className={`badge ${pct >= 75 ? 'badge-success' : pct >= 60 ? 'badge-warning' : 'badge-danger'}`}>{pct}%</span>
                      </div>
                      <div className="progress-bar-wrapper"><div className={`progress-bar-fill ${barColor}`} style={{ width: `${pct}%` }} /></div>
                    </div>
                  )
                })}
              </div>
          }
        </div>

        {/* Placements */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Placement Applications</div>
            <Link to="/placements" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {stats.placements.length === 0
            ? <div className="empty-state" style={{ padding: '2rem 1rem' }}><div className="empty-state-icon">💼</div><p>No applications tracked yet</p></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {stats.placements.slice(0, 4).map((p) => (
                  <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--white)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.company}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.role}</div>
                    </div>
                    <span className={`badge ${getStatusBadge(p.status)}`}>{p.status}</span>
                  </div>
                ))}
              </div>
          }
        </div>

        {/* Todos */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Today's Tasks</div>
              <div className="card-subtitle">{completedToday}/{todayTodos.length} completed</div>
            </div>
            <Link to="/todos" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {todayTodos.length === 0
            ? <div className="empty-state" style={{ padding: '2rem 1rem' }}><div className="empty-state-icon">✅</div><p>No tasks for today</p></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {todayTodos.slice(0, 5).map((t) => (
                  <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 18, height: 18, borderRadius: 4, border: '1.5px solid var(--border-light)', background: t.completed ? 'var(--white)' : 'transparent', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {t.completed && <span style={{ fontSize: '0.625rem', color: 'var(--black)', fontWeight: 700 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: '0.875rem', color: t.completed ? 'var(--text-muted)' : 'var(--text-secondary)', textDecoration: t.completed ? 'line-through' : 'none', flex: 1 }}>{t.text}</span>
                    <span className={`badge ${t.priority === 'High' ? 'badge-danger' : t.priority === 'Medium' ? 'badge-warning' : 'badge-neutral'}`}>{t.priority}</span>
                  </div>
                ))}
              </div>
          }
        </div>

      </div>
    </div>
  )
}

function getTimeOfDay() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

function getDeadlineBadge(deadline) {
  const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0) return { cls: 'badge-danger', label: 'Overdue' }
  if (days <= 2) return { cls: 'badge-warning', label: `${days}d left` }
  return { cls: 'badge-info', label: `${days}d left` }
}

function getStatusBadge(status) {
  const map = { 'Applied': 'badge-info', 'Shortlisted': 'badge-warning', 'Interview Scheduled': 'badge-warning', 'Offer Received': 'badge-success', 'Rejected': 'badge-danger', 'Withdrawn': 'badge-neutral' }
  return map[status] || 'badge-neutral'
}
