import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import './StudentPages.css'

export default function SessionsPage() {
  const { profile } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    if (profile?.level) loadSessions()
  }, [profile?.level])

  async function loadSessions() {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('level', profile.level)
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
      if (error) throw error
      setSessions(data || [])
    } catch (err) {
      console.error('Load sessions error:', err)
    } finally {
      setLoading(false)
    }
  }

  function getYouTubeId(url) {
    if (!url) return null
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&\n?#]+)/)
    return match ? match[1] : null
  }

  const filtered = filter
    ? sessions.filter(s => s.topic?.toLowerCase().includes(filter.toLowerCase()) || s.title.toLowerCase().includes(filter.toLowerCase()))
    : sessions

  // Group by topic
  const grouped = filtered.reduce((acc, s) => {
    const topic = s.topic || 'General'
    if (!acc[topic]) acc[topic] = []
    acc[topic].push(s)
    return acc
  }, {})

  if (loading) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">🎬 Recorded Sessions</h1>
        <div className="sessions-grid">
          {[1, 2, 3].map(i => <div key={i} className="skeleton skeleton-card" style={{ height: 280 }} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">🎬 Recorded Sessions</h1>

      <div style={{ marginBottom: 24 }}>
        <input
          className="input-field"
          placeholder="🔍 Search sessions by title or topic..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{ maxWidth: 400 }}
        />
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📹</div>
          <h3>No Sessions Available Yet</h3>
          <p className="text-muted">Your teacher hasn't published any video sessions for Level {profile.level} yet.</p>
        </div>
      ) : (
        Object.entries(grouped).map(([topic, items]) => (
          <div key={topic} style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--primary-dark)' }}>📂 {topic}</h3>
            <div className="sessions-grid">
              {items.map(session => {
                const videoId = getYouTubeId(session.youtube_url)
                return (
                  <div key={session.id} className="session-card">
                    <div className="session-video">
                      {videoId ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title={session.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                          Video unavailable
                        </div>
                      )}
                    </div>
                    <div className="session-info">
                      <div className="session-title">{session.title}</div>
                      <div className="session-topic">{session.topic}</div>
                      {session.description && <div className="session-desc">{session.description}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
