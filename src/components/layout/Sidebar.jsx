import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import './Sidebar.css'

const studentNav = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard', end: true },
  { path: '/dashboard/sessions', icon: '🎬', label: 'Sessions' },
  { path: '/dashboard/marks', icon: '📊', label: 'My Marks' },
  { path: '/dashboard/assignments', icon: '📝', label: 'Assignments' },
  { path: '/dashboard/calendar', icon: '📅', label: 'Exam Calendar' },
  { path: '/dashboard/announcements', icon: '📢', label: 'Announcements' },
]

const parentNav = [
  { path: '/parent', icon: '🏠', label: 'Dashboard', end: true },
]

const adminNav = [
  { path: '/admin', icon: '🏠', label: 'Dashboard', end: true },
  { path: '/admin/students', icon: '👥', label: 'Students' },
  { path: '/admin/marks', icon: '📊', label: 'Marks' },
  { path: '/admin/sessions', icon: '🎬', label: 'Sessions' },
  { path: '/admin/assignments', icon: '📝', label: 'Assignments' },
  { path: '/admin/grading', icon: '✏️', label: 'Grading' },
  { path: '/admin/calendar', icon: '📅', label: 'Calendar' },
  { path: '/admin/analytics', icon: '📈', label: 'Analytics' },
  { path: '/admin/announcements', icon: '📢', label: 'Announcements' },
  { path: '/admin/testimonials', icon: '⭐', label: 'Testimonials' },
  { path: '/admin/settings', icon: '⚙️', label: 'Settings' },
]

export default function Sidebar({ role, onOpenSettings }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { profile, logOut } = useAuth()
  const navigate = useNavigate()

  const navItems = role === 'parent' ? parentNav
    : role === 'admin' ? adminNav : studentNav

  const handleLogout = async () => {
    await logOut()
    navigate('/')
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile toggle */}
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? '✕' : '☰'}
      </button>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo area */}
        <div className="sidebar-logo" onClick={() => setCollapsed(!collapsed)}>
          <span className="sidebar-logo-icon">∫</span>
          {!collapsed && <span className="sidebar-logo-text">Dr. Gouda</span>}
        </div>

        {/* Profile */}
        <div className="sidebar-profile" onClick={onOpenSettings} style={{ cursor: 'pointer' }} title="Profile Settings">
          <div className="sidebar-avatar">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
            ) : null}
            {(!profile?.avatar_url) ? (profile?.full_name?.charAt(0)?.toUpperCase() || '?') : null}
          </div>
          {!collapsed && (
            <div className="sidebar-profile-info">
              <div className="sidebar-profile-name">{profile?.full_name || 'User'}</div>
              <div className="sidebar-profile-role">{profile?.role || 'Loading...'}</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              {!collapsed && <span className="sidebar-link-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="sidebar-bottom">
          <button className="sidebar-link" onClick={handleLogout}>
            <span className="sidebar-link-icon">🚪</span>
            {!collapsed && <span className="sidebar-link-label">Log Out</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
