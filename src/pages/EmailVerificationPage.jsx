import React, { useState } from 'react'
import { Mail, RotateCw, LogIn, ChevronRight } from 'lucide-react'

const EmailVerificationPage = ({ email, onBackToLanding, onEmailConfirmed }) => {
  const [isResending, setIsResending] = useState(false)
  const [message, setMessage] = useState('')

  const handleResend = async () => {
    setIsResending(true)
    setMessage('')
    // Simulate API call
    setTimeout(() => {
      setMessage('A new verification email has been sent successfully!')
      setIsResending(false)
    }, 1500)
  }

  return (
    <div className="w-full min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between relative select-none math-grid-bg">
      
      {/* 1. Header Bar for visual consistency */}
      <header className="w-full py-4 px-6 md:px-10 border-b border-gray-100 flex items-center justify-between z-30 bg-white/70 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-2">
          {/* Logo 3D Cube outline */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-700">
            <path d="M12 2 L21 7 L21 17 L12 22 L3 17 L3 7 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M12 2 L12 12 L21 17 M12 12 L3 17" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 6.5 L7 9 L12 11.5 L17 9 Z" fill="currentColor" fillOpacity="0.15" />
          </svg>
          <span className="text-base md:text-lg font-bold tracking-wider text-gray-800 uppercase handwritten-title">
            DR. GOUDA'S ACADEMIC PORTAL
          </span>
        </div>
      </header>

      {/* Background 3D Elements and Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full opacity-60 blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-tr from-cyan-50 to-blue-50 rounded-full opacity-50 blur-3xl"></div>

        {/* 3D Wireframe Cube SVG floating */}
        <div className="absolute top-1/4 right-1/4 float-shape-1">
          <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z" stroke="#0066ff" strokeWidth="1.5" strokeOpacity="0.15" />
            <path d="M50 10 L50 50 L85 70 M50 50 L15 70" stroke="#0066ff" strokeWidth="1.5" strokeDasharray="3 3" strokeOpacity="0.15" />
            <path d="M15 30 L50 50 L85 30" stroke="#0066ff" strokeWidth="1.5" strokeOpacity="0.15" />
          </svg>
        </div>

        {/* Floating math symbols */}
        <span className="absolute top-1/3 left-12 text-5xl text-blue-200 font-bold opacity-30 select-none animate-pulse">∫</span>
        <span className="absolute bottom-1/3 right-16 text-5xl text-purple-200 font-bold opacity-35 select-none animate-pulse">Σ</span>
      </div>

      {/* 2. Central Modal Card Container - No scroll on desktop */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-6 relative z-10 lg:overflow-hidden flex-shrink-0">
        <div className="w-full max-w-lg animate-fade-in-up">
          
          {/* Glassmorphic central card */}
          <div className="glassmorphic p-6 md:p-10 neon-glow-purple border border-white/60 shadow-2xl text-center">
            
            {/* Pulsing Envelope Container */}
            <div className="mb-6 flex justify-center">
              <div className="relative w-16 h-16 flex items-center justify-center bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full animate-ping opacity-25"></div>
                <Mail size={28} className="text-white" />
              </div>
            </div>

            {/* Title - Gradient font */}
            <h1 className="text-2xl md:text-3xl font-bold gradient-blue-purple mb-5 handwritten-title tracking-wide">
              CONFIRM YOUR EMAIL ADDRESS
            </h1>

            {/* Description */}
            <div className="space-y-3 mb-6 text-gray-700 leading-relaxed text-xs md:text-sm text-left bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
              <p className="font-semibold text-gray-800">
                <span className="text-cyan-500 font-bold text-base mr-1">Σ</span>
                Dr. Gouda's Portal has sent a verification link to your email. Please check your inbox and click the link to activate your account. You can log in once your email is confirmed.
              </p>
              <p className="text-[11px] text-gray-500 italic border-t border-gray-100 pt-2.5">
                Dr. Gouda's specialized platform for advanced math education | Mastering foundational concepts and achieving academic success.
              </p>
            </div>

            {/* Target Email address showcase */}
            <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-3 mb-6">
              <p className="text-[10px] text-blue-700 font-semibold mb-0.5">Awaiting confirmation for:</p>
              <p className="text-sm font-bold text-gray-800 truncate">{email}</p>
            </div>

            {/* Alert Message */}
            {message && (
              <div className="mb-4 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-[11px] font-semibold flex items-center justify-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                {message}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2.5">
              {/* Resend Email Button */}
              <button
                onClick={handleResend}
                disabled={isResending}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:shadow-lg text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <RotateCw size={14} className={isResending ? 'animate-spin' : ''} />
                {isResending ? 'SENDING EMAIL...' : 'RESEND VERIFICATION EMAIL'}
              </button>

              {/* Simulation confirmation button */}
              <button
                onClick={onEmailConfirmed}
                className="w-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 py-2.5 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all"
              >
                Simulate Confirmation Link Click <ChevronRight size={12} />
              </button>
            </div>

            {/* Back to Sign Up */}
            <div className="mt-5">
              <button
                onClick={onBackToLanding}
                className="text-gray-500 hover:text-blue-600 text-[11px] font-bold underline transition-colors"
              >
                Back to Sign Up
              </button>
            </div>

          </div>
        </div>
      </main>

      {/* 3. Global System Footer */}
      <footer className="w-full border-t border-gray-100 py-3.5 px-6 md:px-10 select-none bg-white/80 backdrop-blur-sm flex-shrink-0 z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs text-gray-500">
          <a href="#" className="hover:text-blue-600 hover:underline transition-colors font-semibold">
            Looking for the [Old Website]?
          </a>
          
          <button 
            onClick={onBackToLanding} 
            className="hover:text-blue-600 hover:underline font-bold transition-colors flex items-center gap-1.5"
          >
            <LogIn size={14} /> Log In
          </button>
        </div>
      </footer>

    </div>
  )
}

export default EmailVerificationPage
