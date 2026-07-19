import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import './StudentPages.css'

export default function StudentDashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({ marks: 0, sessions: 0, assignments: 0, announcements: 0 })
  const [recentMarks, setRecentMarks] = useState([])
  const [upcomingExam, setUpcomingExam] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile?.id) loadDashboardData()
  }, [profile?.id])

  async function loadDashboardData() {
    try {
      const [marksRes, sessionsRes, assignmentsRes, announcementsRes, calendarRes] = await Promise.all([
        supabase.from('exam_marks').select('*').eq('student_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('sessions').select('id').eq('level', profile.level).eq('is_published', true),
        supabase.from('submissions').select('*, assignments(title, due_date)').eq('student_id', profile.id),
        supabase.from('announcements').select('id').or(`level.is.null,level.eq.${profile.level}`),
        supabase.from('exam_calendar').select('*').eq('level', profile.level).gte('exam_date', new Date().toISOString()).order('exam_date').limit(1),
      ])

      setStats({
        marks: marksRes.data?.length || 0,
        sessions: sessionsRes.data?.length || 0,
        assignments: assignmentsRes.data?.length || 0,
        announcements: announcementsRes.data?.length || 0,
      })
      setRecentMarks((marksRes.data || []).slice(0, 5))
      setUpcomingExam(calendarRes.data?.[0] || null)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dash-page">
        <div className="dash-stats-grid">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton skeleton-card" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">📚 My Dashboard</h1>

      {/* Stats Cards */}
      <div className="dash-stats-grid">
        <Link to="/dashboard/marks" className="dash-stat-card">
          <div className="dash-stat-icon">📊</div>
          <div className="dash-stat-value font-mono">{stats.marks}</div>
          <div className="dash-stat-label">Exam Marks</div>
        </Link>
        <Link to="/dashboard/sessions" className="dash-stat-card">
          <div className="dash-stat-icon">🎬</div>
          <div className="dash-stat-value font-mono">{stats.sessions}</div>
          <div className="dash-stat-label">Video Sessions</div>
        </Link>
        <Link to="/dashboard/assignments" className="dash-stat-card">
          <div className="dash-stat-icon">📝</div>
          <div className="dash-stat-value font-mono">{stats.assignments}</div>
          <div className="dash-stat-label">Assignments</div>
        </Link>
        <Link to="/dashboard/announcements" className="dash-stat-card">
          <div className="dash-stat-icon">📢</div>
          <div className="dash-stat-value font-mono">{stats.announcements}</div>
          <div className="dash-stat-label">Announcements</div>
        </Link>
      </div>

      {/* Content Row */}
      <div className="dash-content-row">
        {/* Upcoming Exam */}
        <div className="card dash-upcoming">
          <h3>📅 Next Exam</h3>
          {upcomingExam ? (
            <div>
              <div className="upcoming-topics">{upcomingExam.topics}</div>
              <div className="upcoming-date">{new Date(upcomingExam.exam_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
              <CountdownTimer targetDate={upcomingExam.exam_date} />
            </div>
          ) : (
            <p className="text-muted">No upcoming exams 🎉</p>
          )}
        </div>

        {/* Recent Marks */}
        <div className="card dash-recent-marks">
          <h3>📊 Recent Marks</h3>
          {recentMarks.length > 0 ? (
            <div className="recent-marks-list">
              {recentMarks.map(m => (
                <div key={m.id} className="recent-mark-item">
                  <span className="recent-mark-name">{m.exam_name}</span>
                  <span className="recent-mark-score font-mono">{m.score}/{m.max_score}</span>
                  <span className="grade-badge" style={{ background: getGradeColor(m.grade) }}>{m.grade}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No marks yet</p>
          )}
          <Link to="/dashboard/marks" className="dash-view-all">View All Marks →</Link>
        </div>
      </div>
    </div>
  )
}

function CountdownTimer({ targetDate }) {
  const [time, setTime] = useState(getTimeLeft(targetDate))

  useEffect(() => {
    const timer = setInterval(() => setTime(getTimeLeft(targetDate)), 1000)
    return () => clearInterval(timer)
  }, [targetDate])

  return (
    <div className="countdown-row">
      <div className="countdown-unit"><span className="font-mono">{time.days}</span><small>Days</small></div>
      <div className="countdown-unit"><span className="font-mono">{time.hours}</span><small>Hours</small></div>
      <div className="countdown-unit"><span className="font-mono">{time.mins}</span><small>Mins</small></div>
      <div className="countdown-unit"><span className="font-mono">{time.secs}</span><small>Secs</small></div>
    </div>
  )
}

function getTimeLeft(target) {
  const diff = Math.max(0, new Date(target) - Date.now())
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    secs: Math.floor((diff % 60000) / 1000),
  }
}

function getGradeColor(grade) {
  const map = { 'A*': '#28a745', A: '#17a2b8', B: '#007bff', C: '#ffc107', D: '#fd7e14', E: '#dc3545', U: '#dc3545' }
  return map[grade] || '#6c757d'
}
