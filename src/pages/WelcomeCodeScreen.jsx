import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useToast } from '../components/ui/Toast'
import './AuthPages.css'

export default function WelcomeCodeScreen() {
  const toast = useToast()
  const location = useLocation()
  const { studentCode, parentCode, studentName } = location.state || {}

  function copy(text) {
    navigator.clipboard.writeText(text)
    toast.success('Code copied to clipboard!')
  }

  if (!studentCode) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <h1>No codes to display</h1>
            <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
              Please sign up first to receive your access codes.
            </p>
            <Link to="/signup" className="btn btn-primary btn-lg">Go to Sign Up</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card welcome-card">
          <div className="welcome-icon">🎉</div>
          <h1>Welcome, {studentName}!</h1>
          <p className="welcome-subtitle">
            We are honored to have you in Dr. Gouda's class. Save your codes below!
          </p>

          <div className="code-display">
            <div className="code-item">
              <span className="code-label">🎓 Student Code</span>
              <div className="code-value">
                <span>{studentCode}</span>
                <button className="code-copy" onClick={() => copy(studentCode)}>📋 Copy</button>
              </div>
            </div>
            {parentCode && (
              <div className="code-item">
                <span className="code-label">👨‍👩‍👧 Parent Code</span>
                <div className="code-value">
                  <span>{parentCode}</span>
                  <button className="code-copy" onClick={() => copy(parentCode)}>📋 Copy</button>
                </div>
              </div>
            )}
          </div>

          <Link to="/login" className="btn btn-primary btn-block btn-lg">
            Go to Login →
          </Link>
        </div>
      </div>
    </div>
  )
}
