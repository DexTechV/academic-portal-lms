import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import './StudentPages.css'

export default function CalendarPage() {
  const { profile } = useAuth()
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile?.level) {
      loadCalendar()
    }
  }, [profile?.level, profile?.branch])

  async function loadCalendar() {
    try {
      const { data, error } = await supabase
        .from('exam_calendar')
        .select('*')
        .eq('level', profile.level)
        .or(`branch.is.null,branch.eq.${profile.branch}`)
        .gte('exam_date', new Date().toISOString())
        .order('exam_date', { ascending: true })

      if (error) throw error
      setExams(data || [])
    } catch (err) {
      console.error('Failed to load exam calendar:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">📅 Exam Calendar</h1>
        <div className="calendar-list">
          {[1, 2].map(i => <div key={i} className="skeleton skeleton-card" style={{ height: 120 }} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">📅 Upcoming Exams</h1>

      {exams.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎉</div>
          <h3>No Exams Scheduled</h3>
          <p className="text-muted">You have no upcoming exams for Level {profile.level} at this moment.</p>
        </div>
      ) : (
        <div className="calendar-list">
          {exams.map(exam => (
            <div key={exam.id} className="calendar-card">
              <div className="calendar-topics">🎯 {exam.topics}</div>
              <div className="calendar-date">
                🗓️ {new Date(exam.exam_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
              {exam.notes && <p className="calendar-notes">💡 Note: {exam.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
