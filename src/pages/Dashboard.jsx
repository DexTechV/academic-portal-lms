import React, { useState, useEffect } from 'react'
import { Play, FileText, BarChart3, Upload, CheckCircle, Clock, Eye, Download, LogOut, AlertTriangle, HelpCircle } from 'lucide-react'
import { getAppConfig } from '../config'
import { backendDatabase, backendAuth } from '../services/backendService'

const Dashboard = ({ studentName, onLogout }) => {
  const config = getAppConfig()
  
  // Dynamic backend states
  const [recordedSessions, setRecordedSessions] = useState([])
  const [assignments, setAssignments] = useState([])
  const [examScores, setExamScores] = useState([])
  const [activeVideo, setActiveVideo] = useState(null)
  
  const [youtubeError, setYoutubeError] = useState('')
  const [uploadingId, setUploadingId] = useState(null)
  const [uploadFeedback, setUploadFeedback] = useState('')
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const FALLBACK_VIDEOS = [
    { id: 'gE_y5T-Ldrs', title: 'Calculus: Limits & Continuity - Chapter 1', date: 'Jun 10, 2026', duration: '1h 12m', views: '2.4K views' },
    { id: '9vKqVkx7sQs', title: 'Calculus: The Derivative Formula - Chapter 2', date: 'Jun 12, 2026', duration: '1h 45m', views: '1.8K views' },
    { id: 'GMH7K-H4cK0', title: 'Physics: Advanced Electromagnetism - Chapter 5', date: 'Jun 13, 2026', duration: '2h 05m', views: '980 views' },
    { id: 'fNk_zzaMoEs', title: 'Algebra: Linear Vector Spaces - Chapter 3', date: 'Jun 14, 2026', duration: '1h 30m', views: '1.2K views' },
  ]

  const ZOOM_CLOUDS = [
    { title: 'Zoom Cloud Live: Mathematical Induction Q&A', date: 'Jun 13, 2026', url: 'https://zoom.us', passcode: 'DrGouda2026' }
  ]

  // 1. Sync data on mount or refresh
  useEffect(() => {
    const loadStudentData = async () => {
      try {
        // Fetch assignments from Supabase/Simulator
        const homework = await backendDatabase.getAssignments(studentName)
        setAssignments(homework)

        // Fetch exam scores from Supabase/Simulator
        const grades = await backendDatabase.getExamScores(studentName)
        setExamScores(grades)
      } catch (e) {
        console.error('Failed to load database items:', e)
      }
    }

    loadStudentData()
  }, [studentName, refreshTrigger])

  // 2. YouTube Channel syncing
  useEffect(() => {
    const syncLectures = async () => {
      if (config.useSimulator || !config.youtubeApiKey || !config.youtubePlaylistId) {
        setRecordedSessions(FALLBACK_VIDEOS)
        return
      }

      try {
        const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=10&playlistId=${config.youtubePlaylistId}&key=${config.youtubeApiKey}`
        const res = await fetch(url)
        if (!res.ok) throw new Error('YouTube sync returned error response')
        const data = await res.json()
        
        if (data.items && data.items.length > 0) {
          const formatted = data.items.map(item => ({
            id: item.snippet.resourceId.videoId,
            title: item.snippet.title,
            date: new Date(item.snippet.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            duration: 'Sync Video',
            views: 'Course playlist'
          }))
          setRecordedSessions(formatted)
        } else {
          setRecordedSessions(FALLBACK_VIDEOS)
        }
      } catch (err) {
        console.error('YouTube api error:', err)
        setYoutubeError('Syncing with YouTube playlist failed. Loaded cache.')
        setRecordedSessions(FALLBACK_VIDEOS)
      }
    }

    syncLectures()
  }, [])

  // 3. Student Homework PDF Upload Handler
  const handleFileUpload = async (e, assignmentId) => {
    const file = e.target.files[0]
    if (!file) return

    setUploadingId(assignmentId)
    setUploadFeedback('Connecting to Telegram Bot API proxy...')

    try {
      await backendDatabase.uploadHomework(assignmentId, studentName, file)
      setUploadFeedback('Upload successful! Registered in Database.')
      setRefreshTrigger(prev => prev + 1)
    } catch (err) {
      console.error(err)
      setUploadFeedback(`Failed: ${err.message}`)
    } finally {
      setTimeout(() => {
        setUploadingId(null)
        setUploadFeedback('')
      }, 3000)
    }
  }

  const handleLogoutClick = async () => {
    try {
      await backendAuth.logOut()
    } catch (e) {
      console.error(e)
    }
    onLogout()
  }

  return (
    <div className="w-full min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between bg-white relative select-none">
      
      {/* Header Bar */}
      <header className="w-full py-3 px-6 md:px-10 border-b border-gray-100 flex items-center justify-between z-30 bg-white/70 backdrop-blur-md flex-shrink-0">
        <div>
          <h1 className="text-xl md:text-2xl font-bold gradient-blue-purple handwritten-title tracking-wide">
            Welcome, {studentName}!
          </h1>
          <p className="text-[10px] text-gray-500 font-semibold mt-0.5 uppercase tracking-wider">
            Σ Student Academic Dashboard
          </p>
        </div>

        <button
          onClick={handleLogoutClick}
          className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl hover:bg-red-100 transition-colors font-bold text-[10px]"
        >
          <LogOut size={12} /> Log Out
        </button>
      </header>

      {/* Main Student Workspace Columns */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col lg:flex-row gap-6 lg:overflow-hidden z-10">
        
        {/* Column 1: Recorded Lectures */}
        <div className="w-full lg:w-4/12 flex flex-col justify-between bg-gray-50/40 border border-gray-100 rounded-3xl p-5 lg:h-full lg:overflow-hidden">
          <div className="flex-1 flex flex-col lg:overflow-hidden min-h-0">
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                  <Play size={15} />
                </div>
                <h2 className="text-sm font-extrabold text-gray-800 tracking-tight">Recorded Lectures</h2>
              </div>
            </div>

            {youtubeError && (
              <p className="text-[9px] text-amber-600 bg-amber-50 border border-amber-100 p-2 rounded-lg mb-3 flex gap-1 items-center font-semibold flex-shrink-0">
                <AlertTriangle size={11} /> {youtubeError}
              </p>
            )}

            {/* Video List */}
            <div className="space-y-3 flex-1 overflow-y-auto pr-1 mb-4 lg:min-h-0 max-h-60 lg:max-h-none">
              {recordedSessions.map((session, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveVideo(session.id)}
                  className="group bg-white border border-gray-200/50 rounded-2xl p-2.5 hover:bg-blue-50/20 hover:border-blue-200 transition-all duration-300 cursor-pointer flex gap-3 shadow-sm"
                >
                  <div className="relative w-16 h-12 bg-gray-900 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <img 
                      src={`https://img.youtube.com/vi/${session.id}/0.jpg`} 
                      alt={session.title} 
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=120";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="p-1 bg-white/95 rounded-full text-blue-600 shadow group-hover:scale-110 transition-transform">
                        <Play size={8} fill="currentColor" />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-[10px] font-bold text-gray-800 line-clamp-2 leading-tight">
                      {session.title}
                    </h3>
                    <p className="text-[8px] text-gray-400 mt-1 font-semibold">{session.date}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Zoom Cloud integrations */}
            <div className="border-t border-gray-100 pt-4 flex-shrink-0 mb-2">
              <h4 className="text-[9px] font-extrabold text-purple-700 uppercase tracking-widest mb-2">Zoom Cloud lectures</h4>
              {ZOOM_CLOUDS.map((zoom, idx) => (
                <div key={idx} className="bg-purple-50/40 border border-purple-100/30 rounded-2xl p-3 flex flex-col justify-between">
                  <p className="text-[10px] font-bold text-gray-800">{zoom.title}</p>
                  <p className="text-[8px] text-purple-500 mt-0.5">Passcode: {zoom.passcode}</p>
                  <a 
                    href={zoom.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="mt-2 text-center bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[9px] font-bold py-2 px-3 rounded-xl transition-all"
                  >
                    STREAM VIA ZOOM CLOUD
                  </a>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Column 2: Homework Assignments & PDF Pipeline */}
        <div className="w-full lg:w-4/12 flex flex-col justify-between bg-gray-50/40 border border-gray-100 rounded-3xl p-5 lg:h-full lg:overflow-hidden">
          <div className="flex-1 flex flex-col lg:overflow-hidden min-h-0">
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg">
                  <FileText size={15} />
                </div>
                <h2 className="text-sm font-extrabold text-gray-800 tracking-tight">My Assignments & H.W.</h2>
              </div>
            </div>

            {/* Assignments List */}
            <div className="space-y-3 flex-1 overflow-y-auto pr-1 mb-2 lg:min-h-0 max-h-60 lg:max-h-none">
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="bg-white border border-gray-200/50 rounded-2xl p-3.5 shadow-sm hover:border-purple-200 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <h3 className="text-[10px] font-bold text-gray-800 leading-snug">{assignment.title}</h3>
                    
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border flex items-center gap-0.5 select-none
                      ${assignment.status === 'submitted' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                      ${assignment.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                      ${assignment.status === 'graded' ? 'bg-blue-50 text-blue-700 border-blue-100' : ''}
                    `}>
                      {assignment.status === 'pending' && <Clock size={8} />}
                      {assignment.status === 'submitted' && <CheckCircle size={8} />}
                      {assignment.status === 'graded' && <Eye size={8} />}
                      {assignment.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-[8px] text-gray-400 font-semibold mb-2.5">Due date: {assignment.dueDate}</p>

                  {/* Submission actions */}
                  <div className="flex gap-2">
                    {assignment.status === 'pending' && (
                      <div className="relative flex-1">
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          onChange={(e) => handleFileUpload(e, assignment.id)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                          disabled={uploadingId !== null}
                        />
                        <button
                          className={`w-full text-center py-2 rounded-xl text-[9px] font-bold transition-all flex items-center justify-center gap-1
                            ${uploadingId === assignment.id ? 'bg-purple-100 text-purple-800 border border-purple-200' : 'bg-purple-600 hover:bg-purple-700 text-white'}
                          `}
                        >
                          <Upload size={11} />
                          {uploadingId === assignment.id ? 'UPLOADING...' : 'UPLOAD PDF'}
                        </button>
                      </div>
                    )}

                    {assignment.status !== 'pending' && (
                      <a
                        href={assignment.status === 'graded' ? assignment.gradedUrl : assignment.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 text-center bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 py-2 rounded-xl text-[9px] font-bold transition-all flex items-center justify-center gap-1"
                      >
                        <Download size={10} />
                        {assignment.status === 'graded' ? 'VIEW GRADED FILE' : 'VIEW SUBMITTED FILE'}
                      </a>
                    )}
                  </div>

                  {uploadingId === assignment.id && (
                    <p className="text-[8px] text-purple-600 font-bold text-center mt-1.5 animate-pulse">{uploadFeedback}</p>
                  )}
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Column 3: Exam Grades & Detailed written remarks */}
        <div className="w-full lg:w-4/12 flex flex-col justify-between bg-gray-50/40 border border-gray-100 rounded-3xl p-5 lg:h-full lg:overflow-hidden">
          <div className="flex-1 flex flex-col lg:overflow-hidden min-h-0">
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                  <BarChart3 size={15} />
                </div>
                <h2 className="text-sm font-extrabold text-gray-800 tracking-tight">Grades & Remarks</h2>
              </div>
            </div>

            {/* Exam scores lists with detailed feedback */}
            <div className="space-y-3 flex-1 overflow-y-auto pr-1 mb-2 lg:min-h-0 max-h-80 lg:max-h-none">
              {examScores.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-400 font-semibold flex flex-col items-center gap-2">
                  <HelpCircle size={24} />
                  No exams graded yet
                </div>
              ) : (
                examScores.map((item, idx) => (
                  <div key={idx} className="bg-white border border-gray-200/50 rounded-2xl p-4 shadow-sm">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-extrabold text-gray-800">{item.exam}</span>
                      <span className="text-blue-600 font-bold text-xs">{item.studentScore}%</span>
                    </div>

                    <div className="flex justify-between text-[8px] text-gray-400 font-semibold mb-2.5">
                      <span>Date: {item.date}</span>
                      <span>Class Avg: {item.classAvg}%</span>
                    </div>

                    {/* Teacher written remarks */}
                    {item.remarks ? (
                      <div className="bg-blue-50/20 border border-blue-100/30 rounded-xl p-2.5 text-[9px] text-gray-600 leading-relaxed italic">
                        "{item.remarks}"
                      </div>
                    ) : (
                      <p className="text-[8px] text-gray-400 italic">No remarks entered</p>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

      </main>

      {/* Floating YouTube video player overlay modal */}
      {activeVideo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl overflow-hidden max-w-3xl w-full shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-800">Playing Course Lecture</h3>
              <button 
                onClick={() => setActiveVideo(null)}
                className="text-gray-400 hover:text-gray-600 font-bold px-2.5 py-1 text-xs bg-gray-50 rounded-full"
              >
                ✕ Close
              </button>
            </div>
            
            <div className="relative aspect-video w-full bg-black">
              <iframe
                title="Lecture Player"
                src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1`}
                className="absolute inset-0 w-full h-full border-0"
                allow="autoplay; encrypted-media"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}

      {/* Footer bar */}
      <footer className="w-full border-t border-gray-100 py-3 px-6 md:px-10 select-none bg-white/80 backdrop-blur-sm flex-shrink-0 z-20 text-center text-[10px] text-gray-400 font-medium">
        © 2026 Dr. Gouda Mathematics Portal | All rights reserved
      </footer>

    </div>
  )
}

export default Dashboard
