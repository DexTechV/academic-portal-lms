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
      const cachedSettings = localStorage.getItem('dr_gouda_settings');
      let syncWithSheets = false;
      if (cachedSettings) {
        try {
          syncWithSheets = JSON.parse(cachedSettings).syncWithGoogleSheets;
        } catch (e) {}
      }

      if (syncWithSheets) {
        // Legacy Google Sheets CSV Sync Mode
        const BRANCH_SHEETS = {
          'Online': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQWNYMF3kzsixS8nJHeNikNbHWE2EiqcuXcXjEdHi0BgyNf7Zs09AiNniVqzzhukzTF9VZemLESN1-X/pub?gid=1911914552&single=true&output=csv',
          'Port-Said': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQgszw2GolCsW8qbjwZm3B5czYkYEvRTzGiK9Hk18AkLCQMFCqEgIoeYO6cmTpQN69uRJkbW1yL_iuX/pub?gid=2134098599&single=true&output=csv', 
          'Obour': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRfAjTkNu-ooxKY-Mo2NOhfzuxjBrqnSXT2mMIgFBR9E9od4aOUeiXSfvRh0pxPTIJEc6NupwczArRq/pub?gid=747231785&single=true&output=csv', 
          'October': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTld1cXJ8U1kU64IFllxPB-5skHEU1hBDpj9f3BE1aiqXqr2Wo6nDxRZurIPynnEvULBSH6JmXdLOd9/pub?gid=2051885946&single=true&output=csv', 
          'Sherouk': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQygEM-hsp7gCDI6Tx2KY5KdrF5pJch4AnEE6Z4xgXhIE0m8PhPXXzTRDCeCnCy1ZfktEolcQYOLBKk/pub?gid=1892717253&single=true&output=csv',
          'Yasmine': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTw7dfl2VCeLIDmoAKhxff3bdKtNZbTOcJsGcyGq0IVGtXvcg_BY3V2GfzoYYKga0pC0kIfpICBf66N/pub?gid=196895144&single=true&output=csv',
        };

        const sheetUrl = BRANCH_SHEETS[profile.branch] || BRANCH_SHEETS['Online'];
        const response = await fetch(sheetUrl);
        const text = await response.text();
        
        // Parse CSV lines safely
        const rows = text.split('\n').map(line => {
          const result = [];
          let current = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              result.push(current.trim().replace(/^"|"$/g, ''));
              current = '';
            } else {
              current += char;
            }
          }
          result.push(current.trim().replace(/^"|"$/g, ''));
          return result;
        });

        if (rows.length < 2) {
          setMarks([]);
          return;
        }

        const headers = rows[0];
        // Find row for student
        const studentRow = rows.find(r => r[1]?.toUpperCase() === profile.student_code?.toUpperCase());
        
        if (!studentRow) {
          setMarks([]);
          return;
        }

        const parsedMarks = [];
        // Typically cols index 3+ are exams
        for (let i = 3; i < headers.length; i++) {
          const examName = headers[i];
          const rawScore = studentRow[i];
          if (!examName || !rawScore) continue;

          // Parse e.g. "18/20" or just "18"
          let score = 0;
          let maxScore = 20;
          if (rawScore.includes('/')) {
            const parts = rawScore.split('/');
            score = parseFloat(parts[0]) || 0;
            maxScore = parseFloat(parts[1]) || 20;
          } else {
            score = parseFloat(rawScore) || 0;
          }

          const grade = calculateGrade(score, maxScore);
          parsedMarks.push({
            id: `sheet-${i}`,
            exam_name: examName,
            score,
            max_score: maxScore,
            grade,
            created_at: new Date().toISOString()
          });
        }
        setMarks(parsedMarks);
      } else {
        // Normal DB Mode
        const { data, error } = await supabase
          .from('exam_marks')
          .select('*')
          .eq('student_id', profile.id)
          .order('created_at', { ascending: true })
        if (error) throw error
        setMarks(data || [])
      }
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
