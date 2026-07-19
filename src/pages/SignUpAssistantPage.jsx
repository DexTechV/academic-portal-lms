import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import { ROLES } from '../config'
import './AuthPages.css'

export default function SignUpAssistantPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!fullName || !email || !password || !phone || !secretKey) {
      toast.warning('Please fill in all fields')
      return
    }

    // A secret key verification to ensure only authorized assistants can register!
    if (secretKey !== 'AssistantGouda2026') {
      toast.error('Invalid Assistant Registration Secret Key!')
      return
    }

    if (password !== confirmPassword) {
      toast.warning('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      // Create assistant profile
      // In local mode, signUp will fallback to local storage
      const res = await signUp({
        fullName,
        email,
        password,
        phone,
        level: 1, // default dummy
        branch: 'Online', // default dummy
        studentCode: 'AST-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
      })

      // Update role to assistant in mock profiles
      const profiles = JSON.parse(localStorage.getItem('dr_gouda_local_profiles') || '[]')
      const profileIndex = profiles.findIndex(p => p.email === email)
      if (profileIndex !== -1) {
        profiles[profileIndex].role = ROLES.ASSISTANT
        localStorage.setItem('dr_gouda_local_profiles', JSON.stringify(profiles))
      }

      toast.success('Assistant Account Created Successfully!')
      navigate('/login')
    } catch (err) {
      toast.error(err.message || 'Assistant registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Link to="/" className="auth-back">← Back to Home</Link>

        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">✏️</div>
            <h1>Assistant Registration</h1>
            <p>Create an assistant account to grade homework and exams</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label>Full Name *</label>
              <input className="input-field" placeholder="Enter assistant name"
                value={fullName} onChange={e => setFullName(e.target.value)} required />
            </div>

            <div className="auth-row">
              <div className="input-group">
                <label>Email *</label>
                <input className="input-field" type="email" placeholder="assistant@drgouda.com"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Phone *</label>
                <input className="input-field" type="tel" placeholder="+20 XXX XXX XXXX"
                  value={phone} onChange={e => setPhone(e.target.value)} required />
              </div>
            </div>

            <div className="auth-row">
              <div className="input-group">
                <label>Password *</label>
                <input className="input-field" type="password" placeholder="Min 6 characters"
                  value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Confirm Password *</label>
                <input className="input-field" type="password" placeholder="Re-enter password"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
              </div>
            </div>

            <div className="input-group">
              <label>Secret Registration Key *</label>
              <input className="input-field" type="password" placeholder="Provided by Dr. Gouda"
                value={secretKey} onChange={e => setSecretKey(e.target.value)} required />
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? <span className="spinner spinner-sm"></span> : 'Register Assistant'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Already have an account? <Link to="/login">Sign In</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
