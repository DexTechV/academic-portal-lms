import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// Public pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import SignUpAssistantPage from './pages/SignUpAssistantPage'
import VerifyEmailPage from './pages/VerifyEmailPage'
import WelcomeCodeScreen from './pages/WelcomeCodeScreen'

// Dashboard layouts
import DashboardLayout from './components/layout/DashboardLayout'

// Student pages
import StudentDashboard from './pages/student/StudentDashboard'
import SessionsPage from './pages/student/SessionsPage'
import MarksPage from './pages/student/MarksPage'
import AssignmentsPage from './pages/student/AssignmentsPage'
import CalendarPage from './pages/student/CalendarPage'
import AnnouncementsPage from './pages/student/AnnouncementsPage'

// Parent pages
import ParentDashboard from './pages/parent/ParentDashboard'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import StudentManagement from './pages/admin/StudentManagement'
import MarksManagement from './pages/admin/MarksManagement'
import SessionsManagement from './pages/admin/SessionsManagement'
import AssignmentsManagement from './pages/admin/AssignmentsManagement'
import GradingOverview from './pages/admin/GradingOverview'
import CalendarManagement from './pages/admin/CalendarManagement'
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard'
import AnnouncementsManager from './pages/admin/AnnouncementsManager'
import TestimonialsManager from './pages/admin/TestimonialsManager'
import SettingsPage from './pages/admin/SettingsPage'

// Toast provider
import { ToastProvider } from './components/ui/Toast'

// Protected route wrapper
function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ height: '100vh' }}>
        <div className="spinner-lg"></div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (!user.email_confirmed_at) return <Navigate to="/verify-email" replace />

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    // Redirect to appropriate dashboard based on role
    if (profile.role === 'parent') return <Navigate to="/parent" replace />
    if (profile.role === 'student') return <Navigate to="/dashboard" replace />
    if (['teacher', 'developer', 'assistant'].includes(profile.role)) return <Navigate to="/admin" replace />
  }

  return children
}

function AppRoutes() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ height: '100vh' }}>
        <div className="spinner-lg"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user && profile ? <Navigate to={getHomePath(profile.role)} replace /> : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to="/welcome" replace /> : <SignUpPage />} />
      <Route path="/signup-assistant" element={user ? <Navigate to="/dashboard" replace /> : <SignUpAssistantPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/welcome" element={<WelcomeCodeScreen />} />

      {/* Student routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['student']}>
          <DashboardLayout role="student" />
        </ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="sessions" element={<SessionsPage />} />
        <Route path="marks" element={<MarksPage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
      </Route>

      {/* Parent routes */}
      <Route path="/parent" element={
        <ProtectedRoute allowedRoles={['parent']}>
          <DashboardLayout role="parent" />
        </ProtectedRoute>
      }>
        <Route index element={<ParentDashboard />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['teacher', 'developer', 'assistant']}>
          <DashboardLayout role="admin" />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="marks" element={<MarksManagement />} />
        <Route path="sessions" element={<SessionsManagement />} />
        <Route path="assignments" element={<AssignmentsManagement />} />
        <Route path="grading" element={<GradingOverview />} />
        <Route path="calendar" element={<CalendarManagement />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="announcements" element={<AnnouncementsManager />} />
        <Route path="testimonials" element={<TestimonialsManager />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function getHomePath(role) {
  switch (role) {
    case 'student': return '/dashboard'
    case 'parent': return '/parent'
    case 'teacher':
    case 'developer':
    case 'assistant': return '/admin'
    default: return '/'
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
