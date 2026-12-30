import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { path: '/dashboard',   icon: '⊞',  label: 'Dashboard'   },
  { path: '/attendance',  icon: '📋',  label: 'Attendance'  },
  { path: '/assignments', icon: '📝',  label: 'Assignments' },
  { path: '/placements',  icon: '💼',  label: 'Placements'  },
  { path: '/skills',      icon: '🎯',  label: 'Skills'      },
  { path: '/todos',       icon: '✅',  label: 'To-Do List'  },
]

const pageTitles = {
  '/dashboard':   { title: 'Dashboard',          subtitle: 'Your academic overview' },
  '/attendance':  { title: 'Attendance Tracker',  subtitle: 'Monitor your class attendance' },
  '/assignments': { title: 'Assignment Manager',  subtitle: 'Track deadlines and progress' },
  '/placements':  { title: 'Placement Tracker',   subtitle: 'Manage job applications' },
  '/skills':      { title: 'Skill Progress',      subtitle: 'Track your skill development' },
  '/todos':       { title: 'Daily To-Do List',    subtitle: 'Manage your daily tasks' },
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U'

  const currentPage = pageTitles[location.pathname] || { title: 'CampusConnect', subtitle: '' }

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h1>CampusConnect</h1>
          <span>Academic Tracker</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Main Menu</div>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{initials}</div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-dept">{user?.department || user?.email}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span>⇤</span> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
            <div className="header-title">
              <h2>{currentPage.title}</h2>
              {currentPage.subtitle && <p>{currentPage.subtitle}</p>}
            </div>
          </div>
          <div className="header-right">
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </div>
    </div>
  )
}
