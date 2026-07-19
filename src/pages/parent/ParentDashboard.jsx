import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, calculateGrade, GRADE_COLORS } from '../../config'
import { useToast } from '../../components/ui/Toast'
import './ParentDashboard.css'

export default function ParentDashboard() {
  const { profile } = useAuth()
  const toast = useToast()
  
  const [isArabic, setIsArabic] = useState(false)
  const [linkedChildren, setLinkedChildren] = useState([])
  const [selectedChildId, setSelectedChildId] = useState('')
  const [selectedChildProfile, setSelectedChildProfile] = useState(null)
  
  const [marks, setMarks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  // Dictionary for Bilingual text
  const t = {
    title: isArabic ? 'لوحة تحكم ولي الأمر' : '👨‍👩‍👧 Parent Dashboard',
    subTitle: isArabic ? 'متابعة علامات طفلك وواجباته المدرسية' : "Track Your Child's Homework & Submissions",
    childSelect: isArabic ? 'اختر الابن/الابنة:' : 'Select Child:',
    noChildren: isArabic ? 'لا يوجد طلاب مرتبطين بحسابك. يرجى إدخال رمز الطالب للربط.' : 'No linked students found. Please enter student code to link.',
    linkNew: isArabic ? 'ربط طالب جديد' : 'Link a Student',
    studentCodePlaceholder: isArabic ? 'أدخل رمز الطالب (مثال: STU-XXXX)' : 'Enter Student Code (e.g. STU-XXXX)',
    linkBtn: isArabic ? 'ربط' : 'Link',
    marksTab: isArabic ? 'الدرجات والامتحانات' : 'Exam Marks',
    homeworkTab: isArabic ? 'الواجبات والتقييمات' : 'Homework & Submissions',
    annTab: isArabic ? 'الإعلانات' : 'Announcements',
    examName: isArabic ? 'الامتحان' : 'Exam',
    score: isArabic ? 'الدرجة' : 'Score',
    grade: isArabic ? 'التقدير' : 'Grade',
    date: isArabic ? 'التاريخ' : 'Date',
    assignment: isArabic ? 'الواجب' : 'Assignment',
    status: isArabic ? 'الحالة' : 'Status',
    evaluation: isArabic ? 'تقييم المعلم' : 'Teacher Evaluation',
    submitted: isArabic ? 'تم التسليم' : 'Submitted',
    graded: isArabic ? 'تم التقييم' : 'Graded',
    pending: isArabic ? 'قيد الانتظار' : 'Pending',
    missing: isArabic ? 'مفقود / متأخر' : 'Missing / Past Due',
    feedback: isArabic ? 'ملاحظات المعلم:' : "Teacher's Feedback:",
    noData: isArabic ? 'لا توجد بيانات متوفرة حالياً' : 'No data available at the moment',
    avgScore: isArabic ? 'متوسط الدرجات' : 'Average Score',
    totalExams: isArabic ? 'إجمالي الامتحانات' : 'Total Exams',
    bestGrade: isArabic ? 'أفضل تقدير' : 'Best Grade',
  }

  useEffect(() => {
    if (profile?.id) {
      loadChildren()
    }
  }, [profile?.id])

  useEffect(() => {
    if (selectedChildId) {
      loadChildData(selectedChildId)
    }
  }, [selectedChildId])

  async function loadChildren() {
    try {
      const { data, error } = await supabase
        .from('parent_links')
        .select('student_id, profiles!parent_links_student_id_fkey(*)')
        .eq('parent_id', profile.id)

      if (error) throw error

      if (data && data.length > 0) {
        const childrenList = data.map(item => item.profiles)
        setLinkedChildren(childrenList)
        setSelectedChildId(childrenList[0].id)
        setSelectedChildProfile(childrenList[0])
      } else {
        setLoading(false)
      }
    } catch (err) {
      console.error('Failed to load children:', err)
      toast.error('Could not load linked children.')
      setLoading(false)
    }
  }

  async function loadChildData(childId) {
    setLoading(true)
    try {
      const child = linkedChildren.find(c => c.id === childId)
      setSelectedChildProfile(child)

      // Fetch marks
      const { data: marksData } = await supabase
        .from('exam_marks')
        .select('*')
        .eq('student_id', childId)
        .order('created_at', { ascending: false })

      // Fetch submissions with assignment details
      const { data: subsData } = await supabase
        .from('submissions')
        .select('*, assignments(title, due_date, max_points)')
        .eq('student_id', childId)

      // Fetch announcements for child's level/branch
      const { data: annsData } = await supabase
        .from('announcements')
        .select('*')
        .or(`level.is.null,level.eq.${child.level}`)
        .or(`branch.is.null,branch.eq.${child.branch}`)
        .order('created_at', { ascending: false })

      setMarks(marksData || [])
      setSubmissions(subsData || [])
      setAnnouncements(annsData || [])
    } catch (err) {
      console.error('Failed to load child data:', err)
      toast.error('Could not load child dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  const [linkCode, setLinkCode] = useState('')
  const [linking, setLinking] = useState(false)

  async function handleLinkChild(e) {
    e.preventDefault()
    if (!linkCode.trim()) return
    setLinking(true)
    try {
      const { data: studentProfile, error: studentErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('student_code', linkCode.trim().toUpperCase())
        .single()

      if (studentErr || !studentProfile) {
        throw new Error(isArabic ? 'رمز الطالب غير صحيح أو غير موجود.' : 'Invalid student code.')
      }

      // Check if already linked
      const isAlreadyLinked = linkedChildren.some(c => c.id === studentProfile.id)
      if (isAlreadyLinked) {
        throw new Error(isArabic ? 'هذا الطالب مرتبط بالفعل بحسابك.' : 'Student is already linked to your account.')
      }

      const { error: linkErr } = await supabase
        .from('parent_links')
        .insert({
          parent_id: profile.id,
          student_id: studentProfile.id
        })

      if (linkErr) throw linkErr

      toast.success(isArabic ? 'تم ربط الطالب بنجاح!' : 'Student linked successfully!')
      setLinkCode('')
      loadChildren()
    } catch (err) {
      toast.error(err.message || 'Linking failed.')
    } finally {
      setLinking(false)
    }
  }

  // Summary Metrics
  const totalExamsVal = marks.length
  const avgScoreVal = totalExamsVal > 0 ? (marks.reduce((sum, m) => sum + (m.score / m.max_score) * 100, 0) / totalExamsVal).toFixed(1) : 0
  const bestGradeVal = totalExamsVal > 0 ? marks.reduce((best, m) => {
    const pct = (m.score / m.max_score) * 100
    const grade = m.grade || calculateGrade(m.score, m.max_score)
    return pct > best.pct ? { pct, grade } : best
  }, { pct: 0, grade: 'U' }).grade : 'N/A'

  if (loading && linkedChildren.length === 0) {
    return (
      <div className="parent-dash">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-card" style={{ height: 200 }} />
      </div>
    )
  }

  return (
    <div className={`parent-dash ${isArabic ? 'rtl' : 'ltr'}`}>
      <div className="parent-dash-header">
        <div>
          <h1>{t.title}</h1>
          <p className="subtitle">{t.subTitle}</p>
        </div>
        <button className="btn btn-secondary language-toggle" onClick={() => setIsArabic(!isArabic)}>
          🌐 {isArabic ? 'English' : 'العربية'}
        </button>
      </div>

      {/* Child selector / linking */}
      <div className="child-control-bar card">
        {linkedChildren.length > 0 ? (
          <div className="child-selector-group">
            <label htmlFor="parent-child-select">{t.childSelect}</label>
            <select
              id="parent-child-select"
              className="select-field"
              value={selectedChildId}
              onChange={e => setSelectedChildId(e.target.value)}
              style={{ maxWidth: 300 }}
            >
              {linkedChildren.map(c => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({isArabic ? `المستوى ${c.level}` : `Level ${c.level}`} - {c.branch})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="text-muted" style={{ margin: 0 }}>{t.noChildren}</p>
        )}

        <form onSubmit={handleLinkChild} className="link-child-form">
          <input
            className="input-field"
            placeholder={t.studentCodePlaceholder}
            value={linkCode}
            onChange={e => setLinkCode(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={linking}>
            {linking ? '...' : t.linkBtn}
          </button>
        </form>
      </div>

      {selectedChildProfile && (
        <>
          {/* Summary stats */}
          <div className="parent-stats-grid">
            <div className="card stat-item-card">
              <div className="stat-value font-mono">{totalExamsVal}</div>
              <div className="stat-label">{t.totalExams}</div>
            </div>
            <div className="card stat-item-card">
              <div className="stat-value font-mono">{avgScoreVal}%</div>
              <div className="stat-label">{t.avgScore}</div>
            </div>
            <div className="card stat-item-card">
              <div className="stat-value font-mono" style={{ color: GRADE_COLORS[bestGradeVal] || 'var(--primary)' }}>{bestGradeVal}</div>
              <div className="stat-label">{t.bestGrade}</div>
            </div>
          </div>

          <div className="parent-content-grid">
            {/* Exam results */}
            <div className="card">
              <h3>📈 {t.marksTab}</h3>
              {marks.length === 0 ? (
                <p className="text-muted text-center" style={{ padding: 20 }}>{t.noData}</p>
              ) : (
                <div className="table-wrapper">
                  <table className="parent-table">
                    <thead>
                      <tr>
                        <th>{t.examName}</th>
                        <th>{t.score}</th>
                        <th>{t.grade}</th>
                        <th>{t.date}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marks.map(m => (
                        <tr key={m.id}>
                          <td>{m.exam_name}</td>
                          <td className="font-mono">{m.score}/{m.max_score}</td>
                          <td>
                            <span className="grade-badge" style={{ background: GRADE_COLORS[m.grade || calculateGrade(m.score, m.max_score)] }}>
                              {m.grade || calculateGrade(m.score, m.max_score)}
                            </span>
                          </td>
                          <td className="text-muted text-sm">{new Date(m.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Assignments */}
            <div className="card">
              <h3>📝 {t.homeworkTab}</h3>
              {submissions.length === 0 ? (
                <p className="text-muted text-center" style={{ padding: 20 }}>{t.noData}</p>
              ) : (
                <div className="parent-submissions-list">
                  {submissions.map(sub => {
                    const ass = sub.assignments || {}
                    
                    let statusLabel = t.pending
                    let statusClass = 'badge-warning'
                    
                    if (sub.status === 'graded') {
                      statusLabel = `${t.graded}: ${sub.grade}/${ass.max_points}`
                      statusClass = 'badge-success'
                    } else if (sub.status === 'submitted') {
                      statusLabel = t.submitted
                      statusClass = 'badge-info'
                    }

                    return (
                      <div key={sub.id} className="parent-submission-item">
                        <div className="item-header">
                          <span className="item-title">{ass.title || 'Assignment'}</span>
                          <span className={`badge ${statusClass}`}>{statusLabel}</span>
                        </div>
                        <div className="item-due text-muted text-sm">
                          {t.date}: {new Date(sub.submitted_at || sub.graded_at).toLocaleDateString()}
                        </div>
                        {sub.status === 'graded' && (
                          <div className="parent-evaluation-box">
                            <strong>{t.feedback}</strong> {sub.feedback || 'N/A'}
                            {sub.annotated_file_url && (
                              <a href={sub.annotated_file_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ marginTop: 8, display: 'inline-block' }}>
                                📄 View Marked Homework
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Announcements */}
          <div className="card" style={{ marginTop: 24 }}>
            <h3>📢 {t.annTab}</h3>
            {announcements.length === 0 ? (
              <p className="text-muted text-center" style={{ padding: 20 }}>{t.noData}</p>
            ) : (
              <div className="parent-announcements">
                {announcements.slice(0, 5).map(ann => (
                  <div key={ann.id} className={`parent-ann-item ${ann.priority}`}>
                    <div className="ann-title">{ann.title}</div>
                    <p className="ann-desc">{ann.content}</p>
                    <small className="text-muted">{new Date(ann.created_at).toLocaleDateString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
