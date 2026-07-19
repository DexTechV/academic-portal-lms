// Supabase Client Configuration
// Replace these with your actual Supabase project credentials
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Grade calculation helper
export function calculateGrade(score, maxScore) {
  const pct = (score / maxScore) * 100
  if (pct >= 90) return 'A*'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B'
  if (pct >= 60) return 'C'
  if (pct >= 50) return 'D'
  if (pct >= 40) return 'E'
  return 'U'
}

// Grade color mapping
export const GRADE_COLORS = {
  'A*': '#28a745',
  'A': '#17a2b8',
  'B': '#007bff',
  'C': '#ffc107',
  'D': '#fd7e14',
  'E': '#dc3545',
  'U': '#dc3545',
}

// Student code generator
export function generateStudentCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'STU-'
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Parent code generator
export function generateParentCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'PAR-'
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Default branches
export const DEFAULT_BRANCHES = [
  'Online',
  'Port-Said',
  'Obour',
  'October',
  'Sherouk',
  'Yasmine',
]

// Role constants
export const ROLES = {
  STUDENT: 'student',
  PARENT: 'parent',
  TEACHER: 'teacher',
  ASSISTANT: 'assistant',
  DEVELOPER: 'developer',
}
