import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../config'
import { useToast } from '../ui/Toast'
import './DashboardLayout.css'

export default function DashboardLayout({ role }) {
  const { profile, fetchProfile } = useAuth()
  const toast = useToast()
  
  // Settings modal state
  const [showSettings, setShowSettings] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)

  // Broadcast popup state
  const [activeBroadcast, setActiveBroadcast] = useState(null)

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
      setAvatarUrl(profile.avatar_url || '')
      loadBroadcastAnnouncement()
    }
  }, [profile])

  async function loadBroadcastAnnouncement() {
    try {
      // Find urgent announcements filtered by student/parent level/branch
      let query = supabase.from('announcements').select('*').eq('priority', 'urgent')
      if (profile.role === 'student') {
        query = query.or(`level.is.null,level.eq.${profile.level}`).or(`branch.is.null,branch.eq.${profile.branch}`)
      }
      
      const { data } = await query.order('created_at', { ascending: false }).limit(1)

      if (data && data.length > 0) {
        const announcement = data[0]
        const viewedKey = `dr_gouda_viewed_broadcast_${announcement.id}`
        if (!localStorage.getItem(viewedKey)) {
          setActiveBroadcast(announcement)
        }
      } else {
        // Mock fallback check
        const mockAnns = JSON.parse(localStorage.getItem('dr_gouda_local_announcements') || '[]')
        const urgentMock = mockAnns.filter(a => a.priority === 'urgent')
        if (urgentMock.length > 0) {
          const latestUrgent = urgentMock[urgentMock.length - 1]
          const viewedKey = `dr_gouda_viewed_broadcast_${latestUrgent.id}`
          if (!localStorage.getItem(viewedKey)) {
            setActiveBroadcast(latestUrgent)
          }
        }
      }
    } catch (e) {
      console.error('Failed to load broadcasts');
    }
  }

  function handleDismissBroadcast() {
    if (activeBroadcast) {
      localStorage.setItem(`dr_gouda_viewed_broadcast_${activeBroadcast.id}`, 'true')
      setActiveBroadcast(null)
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const isMockMode = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('your-project')
      
      if (isMockMode) {
        const profiles = JSON.parse(localStorage.getItem('dr_gouda_local_profiles') || '[]')
        const idx = profiles.findIndex(p => p.id === profile.id)
        if (idx !== -1) {
          profiles[idx].full_name = fullName
          profiles[idx].phone = phone
          profiles[idx].avatar_url = avatarUrl
          localStorage.setItem('dr_gouda_local_profiles', JSON.stringify(profiles))
          
          // Also update active session cache
          const cachedSession = JSON.parse(localStorage.getItem('dr_gouda_mock_session') || '{}')
          if (cachedSession.profile) {
            cachedSession.profile.full_name = fullName
            cachedSession.profile.phone = phone
            cachedSession.profile.avatar_url = avatarUrl
            localStorage.setItem('dr_gouda_mock_session', JSON.stringify(cachedSession))
          }
        }
        toast.success('Profile settings updated locally!')
      } else {
        const { error } = await supabase
          .from('profiles')
          .update({ full_name: fullName, phone, avatar_url: avatarUrl })
          .eq('id', profile.id)

        if (error) throw error

        if (password) {
          const { error: pwdErr } = await supabase.auth.updateUser({ password })
          if (pwdErr) throw pwdErr
        }
        toast.success('Profile settings updated successfully!')
      }
      
      await fetchProfile(profile.id)
      setShowSettings(false)
    } catch (err) {
      toast.error(err.message || 'Failed to update settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar role={role} onOpenSettings={() => setShowSettings(true)} />
      <div className="dashboard-main">
        <Header onOpenSettings={() => setShowSettings(true)} />
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>

      {/* Profile Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-card card" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', width: '90%' }}>
            <h3>⚙️ Profile Settings</h3>
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              <div className="input-group">
                <label>Full Name</label>
                <input className="input-field" value={fullName} onChange={e => setFullName(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Phone Number</label>
                <input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Avatar Image URL</label>
                <input className="input-field" placeholder="Paste portrait/avatar URL link" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} />
              </div>
              <div className="input-group">
                <label>Change Password (Optional)</label>
                <input className="input-field" type="password" placeholder="Leave blank to keep current" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary btn-block" onClick={() => setShowSettings(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Broadcast alert popup */}
      {activeBroadcast && (
        <div className="modal-overlay" style={{ zIndex: 11000 }}>
          <div className="modal-card card alert-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', width: '90%', border: '2px solid var(--error)', boxShadow: '0 0 30px rgba(220, 53, 69, 0.3)' }}>
            <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '12px' }}>📢</div>
            <h2 className="gradient-text" style={{ fontSize: '1.4rem', textAlign: 'center', marginBottom: '12px' }}>Important Broadcast</h2>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{activeBroadcast.title}</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{activeBroadcast.content}</p>
            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={handleDismissBroadcast} style={{ padding: '10px 32px' }}>Got it! Understood</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
