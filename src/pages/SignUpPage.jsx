import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/ui/Toast'
import { generateStudentCode, generateParentCode, DEFAULT_BRANCHES } from '../config'
import './AuthPages.css'

function PasswordRulesChecklist({ password }) {
  const hasMinLen = password.length >= 6;
  const hasCapital = /[A-Z]/.test(password);
  const hasSpecial = /[0-9]/.test(password) || /[^a-zA-Z0-9]/.test(password);

  return (
    <div className="password-rules-checklist" style={{ fontSize: '0.8rem', marginTop: '6px', color: 'var(--text-secondary)' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <span>{hasMinLen ? '🟢' : '🔴'}</span>
        <span>At least 6 characters</span>
      </div>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <span>{hasCapital ? '🟢' : '🔴'}</span>
        <span>At least one capital letter</span>
      </div>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <span>{hasSpecial ? '🟢' : '🔴'}</span>
        <span>At least one number or symbol</span>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { signUp } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  // Student fields
  const [studentData, setStudentData] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    phone: '', level: '', branch: '',
  })

  // Parent fields
  const [parentData, setParentData] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    phone: '', relationship: '',
  })

  function updateStudent(field, value) {
    setStudentData(prev => ({ ...prev, [field]: value }))
  }

  function updateParent(field, value) {
    setParentData(prev => ({ ...prev, [field]: value }))
  }

  function validatePassword(pass) {
    if (pass.length < 6) return 'Password must be at least 6 characters long.'
    if (!/[A-Z]/.test(pass)) return 'Password must contain at least one capital letter.'
    if (!/[0-9]/.test(pass) && !/[^a-zA-Z0-9]/.test(pass)) {
      return 'Password must contain at least one number or special character.'
    }
    return null
  }

  function goToStep2() {
    const { fullName, email, password, confirmPassword, phone, level, branch } = studentData
    if (!fullName || !email || !password || !phone || !level || !branch) {
      toast.warning('Please fill in all fields'); return
    }
    const pwdError = validatePassword(password)
    if (pwdError) { toast.warning(`Student password: ${pwdError}`); return }
    if (password !== confirmPassword) { toast.warning('Passwords do not match'); return }
    setStep(2)
  }

  async function handleSignUp(skipParent = false) {
    setLoading(true)
    try {
      const studentCode = generateStudentCode()
      const parentCode = skipParent ? null : generateParentCode()

      const parentInfo = skipParent ? null : {
        fullName: parentData.fullName,
        email: parentData.email,
        password: parentData.password,
        phone: parentData.phone,
        parentCode,
      }

      if (!skipParent) {
        if (!parentData.fullName || !parentData.email || !parentData.password) {
          toast.warning('Please fill in parent details or skip'); setLoading(false); return
        }
        const pwdError = validatePassword(parentData.password)
        if (pwdError) { toast.warning(`Parent password: ${pwdError}`); setLoading(false); return }
        if (parentData.password !== parentData.confirmPassword) {
          toast.warning('Parent passwords do not match'); setLoading(false); return
        }
      }

      const res = await signUp(
        { ...studentData, studentCode },
        parentInfo
      )

      setResult({
        studentCode: res.studentCode,
        parentCode: res.parentCode,
        studentName: studentData.fullName,
      })
      setStep(3)
      toast.success('Account created successfully!')
    } catch (err) {
      toast.error(err.message || 'Sign up failed. Please try again.')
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

        {/* Progress bar */}
        <div className="signup-progress">
          {[1, 2, 3].map(s => (
            <div key={s} className={`progress-step ${step >= s ? 'active' : ''} ${step > s ? 'done' : ''}`}>
              <div className="progress-dot">{step > s ? '✓' : s}</div>
              <span>{s === 1 ? 'Student' : s === 2 ? 'Parent' : 'Done'}</span>
            </div>
          ))}
          <div className="progress-line">
            <div className="progress-fill" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
          </div>
        </div>

        {/* Step 1: Student */}
        {step === 1 && (
          <div className="auth-card" key="step1">
            <div className="auth-header">
              <h1>🎓 Student Registration</h1>
              <p>Step 1 of 3 — Tell us about yourself</p>
            </div>

            <div className="auth-form">
              <div className="input-group">
                <label>Full Name *</label>
                <input className="input-field" placeholder="Enter your full name"
                  value={studentData.fullName} onChange={e => updateStudent('fullName', e.target.value)} />
              </div>
              <div className="auth-row">
                <div className="input-group">
                  <label>Email *</label>
                  <input className="input-field" type="email" placeholder="your.email@example.com"
                    value={studentData.email} onChange={e => updateStudent('email', e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Phone *</label>
                  <input className="input-field" type="tel" placeholder="+20 XXX XXX XXXX"
                    value={studentData.phone} onChange={e => updateStudent('phone', e.target.value)} />
                </div>
              </div>
              <div className="auth-row">
                <div className="input-group">
                  <label>Password *</label>
                  <input className="input-field" type="password" placeholder="Min 6 characters"
                    value={studentData.password} onChange={e => updateStudent('password', e.target.value)} />
                  <PasswordRulesChecklist password={studentData.password} />
                </div>
                <div className="input-group">
                  <label>Confirm Password *</label>
                  <input className="input-field" type="password" placeholder="Re-enter password"
                    value={studentData.confirmPassword} onChange={e => updateStudent('confirmPassword', e.target.value)} />
                </div>
              </div>
              <div className="auth-row">
                <div className="input-group">
                  <label>Level *</label>
                  <select className="select-field" value={studentData.level} onChange={e => updateStudent('level', parseInt(e.target.value))}>
                    <option value="">Select Level</option>
                    <option value={1}>Level 1 — Foundation</option>
                    <option value={2}>Level 2 — Intermediate</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Branch *</label>
                  <select className="select-field" value={studentData.branch} onChange={e => updateStudent('branch', e.target.value)}>
                    <option value="">Select Branch</option>
                    {DEFAULT_BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>

              <button className="btn btn-primary btn-block btn-lg" onClick={goToStep2}>
                Continue to Parent Info →
              </button>
            </div>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/login">Sign In</Link></p>
            </div>
          </div>
        )}

        {/* Step 2: Parent */}
        {step === 2 && (
          <div className="auth-card" key="step2">
            <div className="auth-header">
              <h1>👨‍👩‍👧 Parent Registration</h1>
              <p>Step 2 of 3 — Parent/Guardian details (optional)</p>
            </div>

            <div className="auth-form">
              <div className="input-group">
                <label>Parent Full Name</label>
                <input className="input-field" placeholder="Enter parent/guardian name"
                  value={parentData.fullName} onChange={e => updateParent('fullName', e.target.value)} />
              </div>
              <div className="auth-row">
                <div className="input-group">
                  <label>Parent Email</label>
                  <input className="input-field" type="email" placeholder="parent@example.com"
                    value={parentData.email} onChange={e => updateParent('email', e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Parent Phone</label>
                  <input className="input-field" type="tel" placeholder="+20 XXX XXX XXXX"
                    value={parentData.phone} onChange={e => updateParent('phone', e.target.value)} />
                </div>
              </div>
              <div className="auth-row">
                <div className="input-group">
                  <label>Password</label>
                  <input className="input-field" type="password" placeholder="Min 6 characters"
                    value={parentData.password} onChange={e => updateParent('password', e.target.value)} />
                  <PasswordRulesChecklist password={parentData.password} />
                </div>
                <div className="input-group">
                  <label>Confirm Password</label>
                  <input className="input-field" type="password" placeholder="Re-enter password"
                    value={parentData.confirmPassword} onChange={e => updateParent('confirmPassword', e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label>Relationship</label>
                <select className="select-field" value={parentData.relationship} onChange={e => updateParent('relationship', e.target.value)}>
                  <option value="">Select Relationship</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="guardian">Guardian</option>
                </select>
              </div>

              <div className="auth-row">
                <button className="btn btn-secondary btn-block" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary btn-block btn-lg" onClick={() => handleSignUp(false)} disabled={loading}>
                  {loading ? <span className="spinner spinner-sm"></span> : 'Complete Registration'}
                </button>
              </div>
              <button className="btn btn-ghost-dark btn-block" onClick={() => handleSignUp(true)} disabled={loading}>
                Skip Parent Registration →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Welcome + Codes */}
        {step === 3 && result && (
          <div className="auth-card welcome-card" key="step3">
            <div className="welcome-icon">🎉</div>
            <h1>Welcome, {result.studentName}!</h1>
            <p className="welcome-subtitle">
              We are honored to have you in Dr. Gouda's class. Below are your access codes — 
              <strong> please save them, we cannot recover them for you.</strong>
            </p>

            <div className="code-display">
              <div className="code-item">
                <span className="code-label">🎓 Student Code</span>
                <div className="code-value">
                  <span>{result.studentCode}</span>
                  <button className="code-copy" onClick={() => { navigator.clipboard.writeText(result.studentCode); toast.success('Copied!') }}>📋 Copy</button>
                </div>
              </div>
              {result.parentCode && (
                <div className="code-item">
                  <span className="code-label">👨‍👩‍👧 Parent Code</span>
                  <div className="code-value">
                    <span>{result.parentCode}</span>
                    <button className="code-copy" onClick={() => { navigator.clipboard.writeText(result.parentCode); toast.success('Copied!') }}>📋 Copy</button>
                  </div>
                </div>
              )}
            </div>

            <div className="welcome-notice">
              ⚠️ Please check your email to verify your account before logging in.
            </div>

            <Link to="/login" className="btn btn-primary btn-block btn-lg">
              Go to Login →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
