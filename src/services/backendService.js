import { createClient } from '@supabase/supabase-js'
import { getAppConfig } from '../config'

let supabase = null

// Initialize Supabase Client dynamically
export const getSupabaseClient = () => {
  if (supabase) return supabase
  
  const config = getAppConfig()
  if (!config.useSimulator && config.supabaseUrl && config.supabaseAnonKey) {
    try {
      supabase = createClient(config.supabaseUrl, config.supabaseAnonKey)
      return supabase
    } catch (e) {
      console.error('Supabase Initialization failed:', e)
    }
  }
  return null
}

// Clear client cache if settings update
export const resetBackendClient = () => {
  supabase = null
}

/* ==========================================
   MOCK / SIMULATOR DATA SEEDING
   ========================================== */
const seedMockDb = () => {
  if (!localStorage.getItem('dr_gouda_db_seeded')) {
    const defaultAssignments = [
      { id: 1, title: 'Calculus Advanced Limit Set', dueDate: '2026-06-20', status: 'pending', fileUrl: null, gradedUrl: null, grade: null, remarks: null },
      { id: 2, title: 'Physics Vector Calculus Lab', dueDate: '2026-06-22', status: 'submitted', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', gradedUrl: null, grade: null, remarks: null },
      { id: 3, title: 'Algebra Coordinate Systems', dueDate: '2026-06-12', status: 'graded', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', gradedUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', grade: 92, remarks: 'Excellent grasp of spatial vectors, Omar! Watch out for minor calculation errors in section B.' },
      { id: 4, title: 'Complex Numbers Identity Proof', dueDate: '2026-06-25', status: 'pending', fileUrl: null, gradedUrl: null, grade: null, remarks: null },
    ]
    const defaultExams = [
      { exam: 'Limits Midterm', studentScore: 92, classAvg: 76, date: 'May 10' },
      { exam: 'Math Test 4', studentScore: 88, classAvg: 58, date: 'May 24' },
      { exam: 'Physics Quiz 3', studentScore: 85, classAvg: 72, date: 'Jun 02' },
      { exam: 'Calculus Exam', studentScore: 94, classAvg: 80, date: 'Jun 12' },
    ]
    const defaultUsers = [
      { email: 'omar.elsherif@example.com', password: 'password', fullName: 'Omar El-Sherif', gradeLevel: 'Grade 11' }
    ]

    localStorage.setItem('dr_gouda_sim_assignments', JSON.stringify(defaultAssignments))
    localStorage.setItem('dr_gouda_sim_exams', JSON.stringify(defaultExams))
    localStorage.setItem('dr_gouda_sim_users', JSON.stringify(defaultUsers))
    localStorage.setItem('dr_gouda_db_seeded', 'true')
  }
}

seedMockDb()

/* ==========================================
   AUTHENTICATION API
   ========================================== */
export const backendAuth = {
  signUp: async (email, password, fullName, gradeLevel) => {
    const config = getAppConfig()
    const client = getSupabaseClient()

    if (config.useSimulator || !client) {
      // Simulator Auth flow
      const users = JSON.parse(localStorage.getItem('dr_gouda_sim_users') || '[]')
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('User already exists in simulator')
      }
      
      const newUser = { email, password, fullName, gradeLevel }
      users.push(newUser)
      localStorage.setItem('dr_gouda_sim_users', JSON.stringify(users))
      return { user: { email, fullName, gradeLevel }, session: true }
    }

    // Real Supabase Auth SignUp
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          grade_level: gradeLevel,
        }
      }
    })
    if (error) throw error
    return data
  },

  logIn: async (email, password) => {
    const config = getAppConfig()
    const client = getSupabaseClient()

    if (config.useSimulator || !client) {
      // Simulator login verification
      const users = JSON.parse(localStorage.getItem('dr_gouda_sim_users') || '[]')
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
      if (!matched) {
        throw new Error('Invalid simulator credentials')
      }
      return { user: { email: matched.email, fullName: matched.fullName, gradeLevel: matched.gradeLevel } }
    }

    // Real Supabase Auth Login
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    
    // Fetch profile details
    const { data: profile, error: profileErr } = await client
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (profileErr) {
      console.warn('Could not read user profile. Creating default mapping...', profileErr)
      return { user: { email: data.user.email, fullName: 'Student', gradeLevel: 'Grade 11' } }
    }

    return { user: { email: data.user.email, fullName: profile.full_name, gradeLevel: profile.grade_level } }
  },

  logOut: async () => {
    const config = getAppConfig()
    const client = getSupabaseClient()
    if (!config.useSimulator && client) {
      await client.auth.signOut()
    }
  }
}

/* ==========================================
   ASSIGNMENTS & PDF PIPELINE API
   ========================================== */
export const backendDatabase = {
  // Fetch assignments list
  getAssignments: async (studentEmail) => {
    const config = getAppConfig()
    const client = getSupabaseClient()

    if (config.useSimulator || !client) {
      return JSON.parse(localStorage.getItem('dr_gouda_sim_assignments') || '[]')
    }

    // Real Supabase query
    // Query profiles to map student email to uuid
    const { data: profile } = await client
      .from('profiles')
      .select('id')
      .eq('full_name', studentEmail) // or email map depending on auth mapping
      .single()

    const { data, error } = await client
      .from('student_submissions')
      .select(`
        id,
        status,
        numerical_grade,
        tg_file_id,
        graded_tg_file_id,
        assignments (
          id,
          title,
          due_date
        )
      `)
    
    if (error) {
      console.error('Fetch assignments error:', error)
      return JSON.parse(localStorage.getItem('dr_gouda_sim_assignments') || '[]')
    }

    return data.map(sub => ({
      id: sub.assignments.id,
      title: sub.assignments.title,
      dueDate: sub.assignments.due_date,
      status: sub.status,
      fileUrl: sub.tg_file_id ? `https://api.telegram.org/file/bot${config.telegramBotToken}/${sub.tg_file_id}` : null,
      gradedUrl: sub.graded_tg_file_id ? `https://api.telegram.org/file/bot${config.telegramBotToken}/${sub.graded_tg_file_id}` : null,
      grade: sub.numerical_grade,
      remarks: null
    }))
  },

  // Student PDF Upload proxy to TelegramBot API
  uploadHomework: async (assignmentId, studentEmail, file) => {
    const config = getAppConfig()
    const client = getSupabaseClient()

    if (config.useSimulator || !config.telegramBotToken || !config.telegramChatId) {
      // Simulator Upload
      const localUrl = URL.createObjectURL(file)
      const current = JSON.parse(localStorage.getItem('dr_gouda_sim_assignments') || '[]')
      const updated = current.map(item => {
        if (item.id === assignmentId) {
          return { ...item, status: 'submitted', fileUrl: localUrl }
        }
        return item
      })
      localStorage.setItem('dr_gouda_sim_assignments', JSON.stringify(updated))
      return { fileUrl: localUrl }
    }

    // Real Telegram Upload Handshake
    const formData = new FormData()
    formData.append('chat_id', config.telegramChatId)
    formData.append('document', file)

    const response = await fetch(`https://api.telegram.org/bot${config.telegramBotToken}/sendDocument`, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) throw new Error('Telegram Bot proxy upload failed')
    const data = await response.json()
    
    if (!data.ok || !data.result.document) {
      throw new Error('Invalid Telegram proxy response')
    }

    const fileId = data.result.document.file_id
    const fileUrl = `https://api.telegram.org/file/bot${config.telegramBotToken}/${fileId}`

    if (client) {
      // Save pointer to Supabase student_submissions
      const { data: userProfile } = await client.auth.getUser()
      if (userProfile?.user) {
        const { error } = await client
          .from('student_submissions')
          .insert({
            assignment_id: assignmentId,
            student_id: userProfile.user.id,
            tg_file_id: fileId,
            status: 'submitted'
          })
        if (error) console.error('Failed to save pointer to Supabase:', error)
      }
    }

    return { fileId, fileUrl }
  },

  // Fetch exam scores
  getExamScores: async (studentEmail) => {
    const config = getAppConfig()
    const client = getSupabaseClient()

    if (config.useSimulator || !client) {
      return JSON.parse(localStorage.getItem('dr_gouda_sim_exams') || '[]')
    }

    const { data, error } = await client
      .from('exam_scores')
      .select(`
        score_obtained,
        teacher_remarks,
        submitted_at,
        exams (
          title,
          max_score
        )
      `)

    if (error) {
      console.error('Exam scores fetch failed:', error)
      return JSON.parse(localStorage.getItem('dr_gouda_sim_exams') || '[]')
    }

    return data.map(score => ({
      exam: score.exams.title,
      studentScore: score.score_obtained,
      classAvg: 70, // static average indicator
      date: new Date(score.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      remarks: score.teacher_remarks
    }))
  }
}
