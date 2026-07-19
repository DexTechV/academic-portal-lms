import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, ROLES } from '../config'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) await fetchProfile(session.user.id)
        else { setProfile(null); setLoading(false) }
      }
    )

    return () => subscription.unsubscribe()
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
  }

  async function logIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function logOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setProfile(null)
  }

  async function resendVerification(email) {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) throw error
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
