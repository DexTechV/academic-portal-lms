import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import './StudentPages.css'

export default function AnnouncementsPage() {
  const { profile } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile?.level) {
      loadAnnouncements()
    }
  }, [profile?.level, profile?.branch])

  async function loadAnnouncements() {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .or(`level.is.null,level.eq.${profile.level}`)
        .or(`branch.is.null,branch.eq.${profile.branch}`)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAnnouncements(data || [])
    } catch (err) {
      console.error('Failed to load announcements:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">📢 Announcements</h1>
        <div className="announcements-list">
          {[1, 2].map(i => <div key={i} className="skeleton skeleton-card" style={{ height: 100 }} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">📢 Announcements</h1>

      {announcements.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📣</div>
          <h3>No Announcements</h3>
          <p className="text-muted">Stay tuned! Announcements from Dr. Gouda will show up here.</p>
        </div>
      ) : (
        <div className="announcements-list">
          {announcements.map(ann => (
            <div key={ann.id} className={`announcement-card ${ann.priority}`}>
              <div className="announcement-title">
                {ann.priority === 'urgent' && '🚨 '}
                {ann.priority === 'high' && '⚠️ '}
                {ann.title}
              </div>
              <p className="announcement-content">{ann.content}</p>
              <div className="announcement-meta">
                Posted on {new Date(ann.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
