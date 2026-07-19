import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, ROLES } from '../config'

const AuthContext = createContext(null)

// Check if we have standard placeholder configuration for Supabase url
const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL
  return url && url !== 'https://your-project.supabase.co' && !url.includes('your-project')
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 1. Check local storage for mock sessions first to support offline persistence
    const cachedMockSession = localStorage.getItem('dr_gouda_mock_session')
    if (cachedMockSession) {
      try {
        const { user: mockUser, profile: mockProfile } = JSON.parse(cachedMockSession)
        setUser(mockUser)
        setProfile(mockProfile)
        setLoading(false)
        return
      } catch (e) {
        localStorage.removeItem('dr_gouda_mock_session')
      }
    }

    if (isSupabaseConfigured()) {
      // Get initial session from Supabase
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        if (session?.user) fetchProfile(session.user.id)
        else setLoading(false)
      }).catch(() => {
        setLoading(false)
      })

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (_event, session) => {
          // If we have a local mock session, do not override with null
          if (localStorage.getItem('dr_gouda_mock_session')) return

          setUser(session?.user ?? null)
          if (session?.user) await fetchProfile(session.user.id)
          else { setProfile(null); setLoading(false) }
        }
      )

      return () => subscription.unsubscribe()
    } else {
      // Fallback for mock local mode when Supabase is not configured
      setLoading(false)
    }
  }, [])

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      if (error) throw error
      setProfile(data)
    } catch (err) {
      console.error('Error fetching profile:', err)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  async function signUp(studentData, parentData = null) {
    // If not configured, run purely locally in Mock Mode
    if (!isSupabaseConfigured()) {
      return signUpLocally(studentData, parentData)
    }

    try {
      // Step 1: Sign up the student
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: studentData.email,
        password: studentData.password,
        options: {
          data: { full_name: studentData.fullName, role: ROLES.STUDENT }
        }
      })
      if (authError) throw authError

      // Step 2: Create student profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: studentData.fullName,
        phone: studentData.phone,
        role: ROLES.STUDENT,
        student_code: studentData.studentCode,
        level: studentData.level,
        branch: studentData.branch,
      })
      if (profileError) throw profileError

      // Step 3: If parent data provided, create parent account
      let parentResult = null
      if (parentData && parentData.email) {
        const { data: parentAuth, error: parentAuthError } = await supabase.auth.signUp({
          email: parentData.email,
          password: parentData.password,
          options: {
            data: { full_name: parentData.fullName, role: ROLES.PARENT }
          }
        })
        if (parentAuthError) throw parentAuthError

        const { error: parentProfileError } = await supabase.from('profiles').insert({
          id: parentAuth.user.id,
          full_name: parentData.fullName,
          phone: parentData.phone,
          role: ROLES.PARENT,
          parent_code: parentData.parentCode,
        })
        if (parentProfileError) throw parentProfileError

        // Link parent to student
        await supabase.from('parent_links').insert({
          parent_id: parentAuth.user.id,
          student_id: authData.user.id,
        })

        parentResult = { code: parentData.parentCode }
      }

      return {
        studentCode: studentData.studentCode,
        parentCode: parentResult?.code || null,
        user: authData.user,
      }
    } catch (err) {
      // If "failed to fetch" or connection failure, automatically fall back to local signup to keep site working!
      if (err.message?.includes('fetch') || err.message?.includes('network')) {
        console.warn('Network error. Falling back to local storage database.')
        return signUpLocally(studentData, parentData)
      }
      throw err
    }
  }

  // Local Mock Registration Implementation
  function signUpLocally(studentData, parentData) {
    const studentId = 'local-student-' + Math.random().toString(36).substr(2, 9)
    const newStudentProfile = {
      id: studentId,
      full_name: studentData.fullName,
      email: studentData.email,
      phone: studentData.phone,
      role: ROLES.STUDENT,
      student_code: studentData.studentCode,
      level: studentData.level,
      branch: studentData.branch,
      created_at: new Date().toISOString()
    }

    const profiles = JSON.parse(localStorage.getItem('dr_gouda_local_profiles') || '[]')
    profiles.push(newStudentProfile)

    let parentResult = null
    const parentId = 'local-parent-' + Math.random().toString(36).substr(2, 9)
    
    if (parentData && parentData.email) {
      const newParentProfile = {
        id: parentId,
        full_name: parentData.fullName,
        email: parentData.email,
        phone: parentData.phone,
        role: ROLES.PARENT,
        parent_code: parentData.parentCode,
        created_at: new Date().toISOString()
      }
      profiles.push(newParentProfile)

      const links = JSON.parse(localStorage.getItem('dr_gouda_local_parent_links') || '[]')
      links.push({ parent_id: parentId, student_id: studentId })
      localStorage.setItem('dr_gouda_local_parent_links', JSON.stringify(links))

      parentResult = { code: parentData.parentCode }
    }

    localStorage.setItem('dr_gouda_local_profiles', JSON.stringify(profiles))

    // Mock auth logins database
    const localAuthList = JSON.parse(localStorage.getItem('dr_gouda_local_auth') || '[]')
    localAuthList.push({ email: studentData.email, password: studentData.password, id: studentId })
    if (parentData && parentData.email) {
      localAuthList.push({ email: parentData.email, password: parentData.password, id: parentId })
    }
    localStorage.setItem('dr_gouda_local_auth', JSON.stringify(localAuthList))

    return {
      studentCode: studentData.studentCode,
      parentCode: parentResult?.code || null,
      user: { id: studentId, email: studentData.email, email_confirmed_at: new Date().toISOString() }
    }
  }

  async function logIn(emailOrUsername, password) {
    // 1. Check for hardcoded admin credentials
    if (emailOrUsername === 'admin' && password === 'D@#56&jd123') {
      const mockAdminUser = {
        id: 'mock-admin-id',
        email: 'admin@drgouda.com',
        email_confirmed_at: new Date().toISOString()
      }
      const mockAdminProfile = {
        id: 'mock-admin-id',
        full_name: 'Daniel Isaac (Developer)',
        role: ROLES.DEVELOPER,
        is_active: true
      }
      
      const mockSession = { user: mockAdminUser, profile: mockAdminProfile }
      localStorage.setItem('dr_gouda_mock_session', JSON.stringify(mockSession))
      setUser(mockAdminUser)
      setProfile(mockAdminProfile)
      return { user: mockAdminUser }
    }

    // 2. Check for hardcoded teacher credentials
    if (emailOrUsername === 'teacher' && password === 'D@#56&jd123') {
      const mockTeacherUser = {
        id: 'mock-teacher-id',
        email: 'teacher@drgouda.com',
        email_confirmed_at: new Date().toISOString()
      }
      const mockTeacherProfile = {
        id: 'mock-teacher-id',
        full_name: 'Dr. Gouda (Teacher)',
        role: ROLES.TEACHER,
        is_active: true
      }
      
      const mockSession = { user: mockTeacherUser, profile: mockTeacherProfile }
      localStorage.setItem('dr_gouda_mock_session', JSON.stringify(mockSession))
      setUser(mockTeacherUser)
      setProfile(mockTeacherProfile)
      return { user: mockTeacherUser }
    }

    // 3. Check mock database in localStorage
    const localAuthList = JSON.parse(localStorage.getItem('dr_gouda_local_auth') || '[]')
    const localUser = localAuthList.find(u => u.email === emailOrUsername && u.password === password)
    if (localUser) {
      const profiles = JSON.parse(localStorage.getItem('dr_gouda_local_profiles') || '[]')
      const userProfile = profiles.find(p => p.id === localUser.id)
      
      if (userProfile) {
        const mockUserObj = {
          id: localUser.id,
          email: localUser.email,
          email_confirmed_at: new Date().toISOString()
        }
        const mockSession = { user: mockUserObj, profile: userProfile }
        localStorage.setItem('dr_gouda_mock_session', JSON.stringify(mockSession))
        setUser(mockUserObj)
        setProfile(userProfile)
        return { user: mockUserObj }
      }
    }

    // 3. Fallback to Supabase if configured
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailOrUsername,
          password
        })
        if (error) throw error
        return data
      } catch (err) {
        // If "failed to fetch" or connection failure, don't throw standard network error
        if (err.message?.includes('fetch') || err.message?.includes('network')) {
          throw new Error('Local mock login credentials incorrect or network offline.')
        }
        throw err
      }
    } else {
      throw new Error('Invalid credentials or Supabase not configured.')
    }
  }

  async function logOut() {
    localStorage.removeItem('dr_gouda_mock_session')
    setUser(null)
    setProfile(null)

    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut()
      } catch (e) {
        // ignore signout network errors
      }
    }
  }

  async function resendVerification(email) {
    if (isSupabaseConfigured()) {
      const { error } = await supabase.auth.resend({ type: 'signup', email })
      if (error) throw error
    }
  }

  const isStudent = profile?.role === ROLES.STUDENT
  const isParent = profile?.role === ROLES.PARENT
  const isTeacher = profile?.role === ROLES.TEACHER
  const isAssistant = profile?.role === ROLES.ASSISTANT
  const isDeveloper = profile?.role === ROLES.DEVELOPER
  const isAdmin = isTeacher || isDeveloper
  const isStaff = isAdmin || isAssistant

  const value = {
    user,
    profile,
    loading,
    signUp,
    logIn,
    logOut,
    resendVerification,
    fetchProfile,
    isStudent,
    isParent,
    isTeacher,
    isAssistant,
    isDeveloper,
    isAdmin,
    isStaff,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
