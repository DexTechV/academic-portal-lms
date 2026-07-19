import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import './Header.css'

export default function Header({ onOpenSettings }) {
  const { profile } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const unreadCount = notifications.filter(n => !n.is_read).length

  useEffect(() => {
    if (profile?.id) loadNotifications()
  }, [profile?.id])

  async function loadNotifications() {
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(20)
      if (data) setNotifications(data)
    } catch (err) {
      console.error('Failed to load notifications:', err)
    }
  }

  async function markAllRead() {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id)
    if (unreadIds.length === 0) return
    await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  return (
    <header className="dash-header">
      <div className="dash-header-left">
        <h2 className="dash-header-greeting">
          {getGreeting()}, <span className="gradient-text">{profile?.full_name?.split(' ')[0] || 'User'}</span>
        </h2>
        <p className="dash-header-meta">
          {profile?.role === 'student' && `Level ${profile?.level} · ${profile?.branch}`}
          {profile?.role === 'parent' && 'Parent Dashboard'}
          {['teacher', 'developer', 'assistant'].includes(profile?.role) && `${profile?.role?.charAt(0).toUpperCase() + profile?.role?.slice(1)} Panel`}
        </p>
      </div>

      <div className="dash-header-right">
        {/* Notification bell */}
        <div className="notif-wrapper">
          <button
            className="notif-bell"
            onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markAllRead(); }}
            aria-label="Notifications"
          >
            🔔
            {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>

          {showNotifs && (
            <div className="notif-dropdown">
              <div className="notif-dropdown-header">
                <span className="fw-600">Notifications</span>
                <button className="text-sm text-muted" onClick={markAllRead}>Mark all read</button>
              </div>
              {notifications.length === 0 ? (
                <div className="notif-empty">No notifications yet</div>
              ) : (
                <div className="notif-list">
                  {notifications.map(n => (
                    <div key={n.id} className={`notif-item ${!n.is_read ? 'unread' : ''}`}>
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-msg">{n.message}</div>
                      <div className="notif-item-time">{timeAgo(n.created_at)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="dash-header-avatar" onClick={onOpenSettings} style={{ cursor: 'pointer' }} title="Profile Settings">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Profile Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
          ) : null}
          {(!profile?.avatar_url) ? (profile?.full_name?.charAt(0)?.toUpperCase() || '?') : null}
        </div>
      </div>
    </header>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}
