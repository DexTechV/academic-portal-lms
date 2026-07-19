import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import { useToast } from '../../components/ui/Toast'
import './StudentPages.css'

export default function AssignmentsPage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [assignments, setAssignments] = useState([])
  const [submissions, setSubmissions] = useState({})
  const [loading, setLoading] = useState(true)
  const [uploadingId, setUploadingId] = useState(null)

  useEffect(() => {
    if (profile?.level) {
      loadData()
    }
  }, [profile?.level, profile?.id])

  async function loadData() {
    try {
      // Load assignments for this student's level and branch (or branch-neutral)
      const { data: assignmentsData, error: assError } = await supabase
        .from('assignments')
        .select('*')
        .eq('level', profile.level)
        .or(`branch.is.null,branch.eq.${profile.branch}`)
        .order('due_date', { ascending: true })

      if (assError) throw assError

      // Load submissions for this student
      const { data: submissionsData, error: subError } = await supabase
        .from('submissions')
        .select('*')
        .eq('student_id', profile.id)

      if (subError) throw subError

      setAssignments(assignmentsData || [])
      
      const subMap = {}
      if (submissionsData) {
        submissionsData.forEach(sub => {
          subMap[sub.assignment_id] = sub
        })
      }
      setSubmissions(subMap)
    } catch (err) {
      console.error('Failed to load assignments:', err)
      toast.error('Could not load assignments.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFileUpload(e, assignmentId) {
    const file = e.target.files[0]
    if (!file) return

    setUploadingId(assignmentId)
    try {
      // 1. Upload to Supabase Storage bucket 'submissions'
      const fileExt = file.name.split('.').pop()
      const fileName = `${profile.id}/${assignmentId}_${Date.now()}.${fileExt}`
      
      const { error: uploadError, data } = await supabase.storage
        .from('submissions')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('submissions')
        .getPublicUrl(fileName)

      const fileUrl = urlData.publicUrl

      // 2. Insert or update submission
      const existingSub = submissions[assignmentId]
      if (existingSub) {
        const { error: dbError } = await supabase
          .from('submissions')
          .update({
            file_urls: [fileUrl],
            status: 'submitted',
            submitted_at: new Date().toISOString(),
          })
          .eq('id', existingSub.id)

        if (dbError) throw dbError
      } else {
        const { error: dbError } = await supabase
          .from('submissions')
          .insert({
            assignment_id: assignmentId,
            student_id: profile.id,
            file_urls: [fileUrl],
            status: 'submitted',
            submitted_at: new Date().toISOString(),
          })

        if (dbError) throw dbError
      }

      toast.success('Homework submitted successfully!')
      loadData()
    } catch (err) {
      console.error('Upload error:', err)
      toast.error(err.message || 'Upload failed. Ensure bucket is configured.')
    } finally {
      setUploadingId(null)
    }
  }

  if (loading) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">📝 Homework & Assignments</h1>
        <div className="assignments-list">
          {[1, 2].map(i => <div key={i} className="skeleton skeleton-card" style={{ height: 160 }} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">📝 Homework & Assignments</h1>

      {assignments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📋</div>
          <h3>No Assignments</h3>
          <p className="text-muted">Assignments for Level {profile.level} will show up here.</p>
        </div>
      ) : (
        <div className="assignments-list">
          {assignments.map(item => {
            const sub = submissions[item.id]
            const isDuePassed = new Date(item.due_date) < new Date()
            
            let statusText = 'Pending'
            let statusClass = 'badge-warning'
            
            if (sub) {
              if (sub.status === 'graded') {
                statusText = `Graded: ${sub.grade}/${item.max_points}`
                statusClass = 'badge-success'
              } else if (sub.status === 'submitted') {
                statusText = 'Submitted'
                statusClass = 'badge-info'
              }
            } else if (isDuePassed) {
              statusText = 'Missing / Past Due'
              statusClass = 'badge-error'
            }

            return (
              <div key={item.id} className="assignment-card">
                <div className="assignment-header">
                  <span className="assignment-title">{item.title}</span>
                  <span className={`badge ${statusClass}`}>{statusText}</span>
                </div>
                <div className="assignment-due">
                  📅 Due Date: {new Date(item.due_date).toLocaleString()}
                </div>
                {item.instructions && (
                  <p className="assignment-instructions">{item.instructions}</p>
                )}
                {item.attachment_urls && item.attachment_urls.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <strong>Materials: </strong>
                    {item.attachment_urls.map((url, index) => (
                      <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ marginRight: 8 }}>
                        📄 Resource {index + 1}
                      </a>
                    ))}
                  </div>
                )}
                
                {/* Grading feedback side-by-side or download */}
                {sub && sub.status === 'graded' && (
                  <div style={{ marginTop: 12, padding: 12, background: 'var(--success-light)', borderRadius: 'var(--radius-md)' }}>
                    <div><strong>Teacher Feedback:</strong> {sub.feedback || 'Excellent work!'}</div>
                    {sub.annotated_file_url && (
                      <a href={sub.annotated_file_url} target="_blank" rel="noopener noreferrer" className="btn btn-success btn-sm" style={{ marginTop: 8 }}>
                        📄 View Annotated PDF (Evaluated Paper)
                      </a>
                    )}
                  </div>
                )}

                {/* File Upload Control */}
                {(!sub || sub.status === 'pending' || (sub.status === 'submitted' && !isDuePassed)) && (
                  <div className="assignment-actions" style={{ marginTop: 16 }}>
                    <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                      {uploadingId === item.id ? 'Uploading...' : sub ? 'Re-submit Homework' : 'Submit Homework'}
                      <input 
                        type="file" 
                        accept=".pdf,.png,.jpg,.jpeg" 
                        style={{ display: 'none' }}
                        disabled={uploadingId === item.id}
                        onChange={(e) => handleFileUpload(e, item.id)}
                      />
                    </label>
                    {sub && sub.file_urls && sub.file_urls.length > 0 && (
                      <a href={sub.file_urls[0]} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        📄 View My Submission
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
  )
}
