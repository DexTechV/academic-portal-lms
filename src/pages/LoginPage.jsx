import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import './AuthPages.css'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { logIn } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) { toast.warning('Please fill in all fields'); return }
    setLoading(true)
    try {
      const { user } = await logIn(email, password)
      toast.success('Welcome back!')
      // AuthContext will handle profile load and App will redirect based on role
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-decor">
        {['∫', 'π', 'Σ', '∆', '∞'].map((s, i) => (
          <span key={i} className="auth-float-symbol" style={{
            left: `${15 + i * 18}%`, animationDelay: `${i * 1.2}s`
          }}>{s}</span>
        ))}
      </div>

      <div className="auth-container">
        <Link to="/" className="auth-back">← Back to Home</Link>

        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">∫</div>
            <h1>Welcome Back</h1>
            <p>Sign in to your Dr. Gouda portal</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label htmlFor="login-email">Email or Username</label>
              <input
                id="login-email"
                type="text"
                className="input-field"
                placeholder="your.email@example.com or username"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input-field"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? <span className="spinner spinner-sm"></span> : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Don't have an account? <Link to="/signup">Create Account</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
