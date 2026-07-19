import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, calculateGrade, GRADE_COLORS } from '../../config'
import { Bar, Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js'
import './StudentPages.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend)

export default function MarksPage() {
  const { profile } = useAuth()
  const [marks, setMarks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile?.id) loadMarks()
  }, [profile?.id])

  async function loadMarks() {
    try {
      const { data, error } = await supabase
        .from('exam_marks')
        .select('*')
        .eq('student_id', profile.id)
        .order('created_at', { ascending: true })
      if (error) throw error
      setMarks(data || [])
    } catch (err) {
      console.error('Load marks error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Compute stats
  const totalExams = marks.length
  const avgScore = totalExams > 0 ? (marks.reduce((sum, m) => sum + (m.score / m.max_score) * 100, 0) / totalExams).toFixed(1) : 0
  const bestGrade = marks.length > 0 ? marks.reduce((best, m) => {
    const pct = (m.score / m.max_score) * 100
    return pct > best.pct ? { pct, grade: m.grade || calculateGrade(m.score, m.max_score) } : best
  }, { pct: 0, grade: 'N/A' }).grade : 'N/A'

  // Grade distribution
  const gradeCount = marks.reduce((acc, m) => {
    const g = m.grade || calculateGrade(m.score, m.max_score)
    acc[g] = (acc[g] || 0) + 1
    return acc
  }, {})

  // Progress chart data
  const progressData = {
    labels: marks.map(m => m.exam_name),
    datasets: [{
      label: 'Score %',
      data: marks.map(m => ((m.score / m.max_score) * 100).toFixed(1)),
      borderColor: '#667eea',
      backgroundColor: 'rgba(102, 126, 234, 0.1)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#667eea',
      pointRadius: 5,
    }]
  }

  // Grade distribution chart
  const gradeLabels = ['A*', 'A', 'B', 'C', 'D', 'E', 'U']
  const gradeDistData = {
    labels: gradeLabels,
    datasets: [{
      label: 'Count',
      data: gradeLabels.map(g => gradeCount[g] || 0),
      backgroundColor: gradeLabels.map(g => GRADE_COLORS[g] || '#6c757d'),
      borderRadius: 8,
    }]
  }

  if (loading) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">📊 My Exam Marks</h1>
        <div className="marks-overview">{[1, 2, 3, 4].map(i => <div key={i} className="skeleton skeleton-card" style={{ height: 80 }} />)}</div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">📊 My Exam Marks</h1>

      {/* Overview */}
      <div className="marks-overview">
        <div className="mark-overview-card">
          <div className="mark-overview-value font-mono" style={{ color: 'var(--primary)' }}>{totalExams}</div>
          <div className="mark-overview-label">Total Exams</div>
        </div>
        <div className="mark-overview-card">
          <div className="mark-overview-value font-mono" style={{ color: 'var(--primary-dark)' }}>{avgScore}%</div>
          <div className="mark-overview-label">Average Score</div>
        </div>
        <div className="mark-overview-card">
          <div className="mark-overview-value font-mono" style={{ color: 'var(--success)' }}>{bestGrade}</div>
          <div className="mark-overview-label">Best Grade</div>
        </div>
        <div className="mark-overview-card">
          <div className="mark-overview-value font-mono">{marks.length > 0 ? calculateGrade(marks[marks.length - 1].score, marks[marks.length - 1].max_score) : 'N/A'}</div>
          <div className="mark-overview-label">Latest Grade</div>
        </div>
      </div>

      {/* Charts */}
      {marks.length > 1 && (
        <div className="chart-container">
          <h3>📈 Progress Over Time</h3>
          <Line data={progressData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100, ticks: { callback: v => v + '%' } } } }} />
        </div>
      )}

      {marks.length > 0 && (
        <div className="chart-container">
          <h3>📊 Grade Distribution</h3>
          <Bar data={gradeDistData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />
        </div>
      )}

      {/* Marks Table */}
      {marks.length > 0 ? (
        <div className="marks-table-container">
          <table className="marks-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {[...marks].reverse().map(m => {
                const pct = ((m.score / m.max_score) * 100).toFixed(1)
                const grade = m.grade || calculateGrade(m.score, m.max_score)
                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.exam_name}</td>
                    <td className="font-mono">{m.score}/{m.max_score}</td>
                    <td className="font-mono">{pct}%</td>
                    <td><span className="grade-badge" style={{ background: GRADE_COLORS[grade] }}>{grade}</span></td>
                    <td className="text-muted text-sm">{new Date(m.created_at).toLocaleDateString()}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📋</div>
          <h3>No Marks Yet</h3>
          <p className="text-muted">Your exam marks will appear here once your teacher uploads them.</p>
        </div>
      )}
    </div>
  )
}
