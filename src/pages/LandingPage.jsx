import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config'
import './LandingPage.css'

export default function LandingPage() {
  const [stats, setStats] = useState({ students: 500, branches: 6, passRate: 95, years: 10 })
  const [testimonials, setTestimonials] = useState([])
  const [typedText, setTypedText] = useState('')
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const statsRef = useRef(null)
  const [countersStarted, setCountersStarted] = useState(false)

  const fullTitle = "Excellence in Every Equation"

  // Typing animation
  useEffect(() => {
    let i = 0
    const timer = setInterval(() => {
      if (i <= fullTitle.length) {
        setTypedText(fullTitle.slice(0, i))
        i++
      } else {
        clearInterval(timer)
      }
    }, 80)
    return () => clearInterval(timer)
  }, [])

  // Load testimonials
  useEffect(() => {
    loadTestimonials()
  }, [])

  // Testimonial carousel auto-scroll
  useEffect(() => {
    if (testimonials.length <= 1) return
    const timer = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [testimonials.length])

  // Intersection observer for stats counter animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !countersStarted) setCountersStarted(true) },
      { threshold: 0.3 }
    )
    if (statsRef.current) observer.observe(statsRef.current)
    return () => observer.disconnect()
  }, [countersStarted])

  async function loadTestimonials() {
    try {
      const { data } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_visible', true)
        .order('created_at', { ascending: false })
        .limit(10)
      if (data?.length) setTestimonials(data)
      else setTestimonials(DEFAULT_TESTIMONIALS)
    } catch {
      setTestimonials(DEFAULT_TESTIMONIALS)
    }
  }

  return (
    <div className="landing">
      {/* Floating math symbols */}
      <div className="math-symbols-bg" aria-hidden="true">
        {['π', '∫', 'Σ', '∆', '∞', 'θ', 'λ', '∂', '√', 'φ'].map((s, i) => (
          <span key={i} className="math-float" style={{
            left: `${10 + (i * 9)}%`,
            animationDelay: `${i * 0.7}s`,
            animationDuration: `${6 + (i % 4)}s`,
            fontSize: `${1.2 + (i % 3) * 0.6}rem`,
          }}>{s}</span>
        ))}
      </div>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <p className="hero-badge">🎓 Dr. Gouda's Mathematics Academy</p>
            <h1 className="hero-title">
              Master <span className="gradient-text-hero">Mathematics</span><br />
              with Dr. Gouda
            </h1>
            <p className="hero-subtitle">
              <span className="typing-text">{typedText}</span>
              <span className="typing-cursor">|</span>
            </p>
            <p className="hero-desc">
              Join hundreds of students achieving A* grades through personalized 
              teaching, real-time analytics, and a premium learning experience 
              across 6 branches nationwide.
            </p>
            <div className="hero-ctas">
              <Link to="/signup" className="btn btn-hero-primary">
                Join Now — It's Free
              </Link>
              <Link to="/login" className="btn btn-hero-secondary">
                Portal Access (Login) →
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="portrait-container">
              <div className="portrait-orbit">
                <span className="orbit-symbol" style={{ '--i': 0 }}>π</span>
                <span className="orbit-symbol" style={{ '--i': 1 }}>∫</span>
                <span className="orbit-symbol" style={{ '--i': 2 }}>Σ</span>
                <span className="orbit-symbol" style={{ '--i': 3 }}>∆</span>
              </div>
              <div className="portrait-glow"></div>
              <img 
                src="/dr_gouda_portrait.png" 
                alt="Dr. Gouda - Mathematics Professor" 
                className="portrait-img"
                onError={(e) => { e.target.style.display = 'none' }}
              />
              <div className="portrait-placeholder">∫</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="stats-bar" ref={statsRef}>
        <AnimatedCounter value={stats.students} suffix="+" label="Students" started={countersStarted} />
        <AnimatedCounter value={stats.branches} label="Branches" started={countersStarted} />
        <AnimatedCounter value={stats.passRate} suffix="%" label="Pass Rate" started={countersStarted} />
        <AnimatedCounter value={stats.years} suffix="+" label="Years Experience" started={countersStarted} />
      </section>

      {/* ── FEATURES ── */}
      <section className="features-section">
        <h2 className="section-title">Everything You Need to <span className="gradient-text-hero">Excel</span></h2>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="testimonials-section">
        <h2 className="section-title">What Our <span className="gradient-text-hero">A* Students</span> Say</h2>
        
        {(() => {
          const list = testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;
          return (
            <div className="testimonials-carousel-wrapper">
              <button 
                className="carousel-nav-btn prev-btn" 
                onClick={() => setCurrentTestimonial(prev => (prev - 1 + list.length) % list.length)}
                aria-label="Previous Testimonial"
              >
                ‹
              </button>
              
              <div className="testimonials-carousel">
                {list.map((t, i) => (
                  <div
                    key={i}
                    className={`testimonial-card ${i === currentTestimonial ? 'active' : ''}`}
                  >
                    <div className="testimonial-quote">"{t.quote}"</div>
                    <div className="testimonial-author">
                      <div className="testimonial-avatar">{t.student_name?.charAt(0)}</div>
                      <div>
                        <div className="testimonial-name">{t.student_name}</div>
                        <div className="testimonial-grade">
                          {t.grade_achieved && <span className="grade-star">⭐ {t.grade_achieved}</span>}
                          {t.branch && <span> · {t.branch}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                className="carousel-nav-btn next-btn" 
                onClick={() => setCurrentTestimonial(prev => (prev + 1) % list.length)}
                aria-label="Next Testimonial"
              >
                ›
              </button>
            </div>
          );
        })()}

        <div className="testimonial-dots">
          {(testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS).map((_, i) => (
            <button
              key={i}
              className={`dot ${i === currentTestimonial ? 'active' : ''}`}
              onClick={() => setCurrentTestimonial(i)}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">∫</span>
            <span>Dr. Gouda's Mathematics Academy</span>
          </div>
          
          <div className="footer-contacts-grid">
            <div className="footer-contact-group">
              <strong>Dani (Developer):</strong>
              <div className="footer-contact-links">
                <a href="https://wa.me/201220505406" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
                <a href="tel:+201220505406">📞 Call</a>
              </div>
            </div>
            <div className="footer-contact-group">
              <strong>Dr. Gouda:</strong>
              <div className="footer-contact-links">
                <a href="https://wa.me/201222890132" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
                <a href="tel:+201222890132">📞 Call</a>
              </div>
            </div>
            <div className="footer-contact-group">
              <strong>Miss Doaa (Assistant):</strong>
              <div className="footer-contact-links">
                <a href="https://wa.me/201006529131" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
                <a href="tel:+201006529131">📞 Call</a>
              </div>
            </div>
          </div>

          <div className="footer-credit">
            Made with 💜 by <strong>Dani Isaac</strong> · © {new Date().getFullYear()}
            <Link to="/signup-assistant" style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.06)', display: 'block', marginTop: '16px' }}>Assistant Portal Creation</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Animated counter component
function AnimatedCounter({ value, suffix = '', label, started }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!started) return
    let start = 0
    const duration = 2000
    const step = (timestamp) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
      setCount(Math.floor(eased * value))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [started, value])

  return (
    <div className="stat-item">
      <div className="stat-number font-mono">{count}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

const FEATURES = [
  { icon: '🎬', title: 'Video Sessions', desc: 'Watch recorded lessons organized by topic. Learn at your own pace, anytime.' },
  { icon: '📊', title: 'Real-Time Grades', desc: 'See your exam marks, grade distribution, and track progress over time.' },
  { icon: '📝', title: 'Smart Assignments', desc: 'Submit homework online and receive annotated feedback from your teacher.' },
  { icon: '📅', title: 'Exam Calendar', desc: 'Never miss an exam with live countdown timers and push notifications.' },
  { icon: '👨‍👩‍👧', title: 'Parent Tracking', desc: 'Parents can monitor homework and grades with their own dashboard.' },
  { icon: '📢', title: 'Instant Updates', desc: 'Get notified about new marks, assignments, and announcements immediately.' },
]

const DEFAULT_TESTIMONIALS = [
  { student_name: 'Ahmed M.', quote: 'Dr. Gouda made me love math. I went from a C to an A* in one semester!', grade_achieved: 'A*', branch: 'Online' },
  { student_name: 'Sara K.', quote: 'The best math teacher in Egypt. His teaching method is incredible.', grade_achieved: 'A*', branch: 'Obour' },
  { student_name: 'Omar H.', quote: 'The portal made studying so much easier. I can review sessions anytime.', grade_achieved: 'A', branch: 'October' },
]
