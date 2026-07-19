import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import './AuthPages.css'

export default function VerifyEmailPage() {
  const { user, resendVerification } = useAuth()
  const toast = useToast()

  async function handleResend() {
    try {
      await resendVerification(user?.email)
      toast.success('Verification email sent! Check your inbox.')
    } catch (err) {
      toast.error(err.message || 'Failed to resend. Try again later.')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📧</div>
          <h1>Check Your Email</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px', lineHeight: 1.7 }}>
            We've sent a verification link to <strong>{user?.email || 'your email'}</strong>.
            Please click the link to activate your account.
          </p>
          <button className="btn btn-primary btn-lg" onClick={handleResend}>
            Resend Verification Email
          </button>
          <div style={{ marginTop: '20px' }}>
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              ← Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
