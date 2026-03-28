import React, { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import AuthPage from './pages/AuthPage'
import MainPage from './pages/MainPage'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'

gsap.registerPlugin(ScrollTrigger)

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate to="/" replace />
}

function AppRoutes({ user, setUser }) {
  const location = useLocation()
  const overlayRef = useRef(null)

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    const strips = overlay.querySelectorAll('.pt-strip')
    gsap.timeline()
      .set(strips, { scaleX: 0, transformOrigin: 'left' })
      .to(strips, {
        scaleX: 1,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.inOut',
      })
      .to(strips, {
        scaleX: 0,
        duration: 0.4,
        stagger: 0.05,
        transformOrigin: 'right',
        ease: 'power2.inOut',
      }, '+=0.05')
  }, [location.pathname])

  return (
    <>
      <div ref={overlayRef} className="page-transition-overlay" aria-hidden="true">
        {[0,1,2,3,4].map(i => (
          <div key={i} className="pt-strip" style={{
            top: `${i * 20}%`,
            height: '22%',
            background: i % 2 === 0 ? 'var(--cyan)' : 'var(--magenta)',
            opacity: 0.9,
          }} />
        ))}
      </div>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/home" replace /> : <AuthPage onLogin={setUser} />} />
        <Route path="/home" element={
          <ProtectedRoute user={user}>
            <MainPage user={user} onLogout={() => setUser(null)} />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthChecked(true)
    })
    return unsub
  }, [])

  useEffect(() => {
    if (!loading) {
      const lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
      })
      const ticker = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(ticker)
      gsap.ticker.lagSmoothing(0)
      lenis.on('scroll', ScrollTrigger.update)
      return () => {
        lenis.destroy()
        gsap.ticker.remove(ticker)
      }
    }
  }, [loading])

  if (!authChecked) return null

  return (
    <BrowserRouter>
      <div className="scanlines">
        <Cursor />
        <div className="film-grain" id="film-grain" />
        {loading && <Preloader onComplete={() => setLoading(false)} />}
        <div style={{ opacity: loading ? 0 : 1, transition: 'opacity 0.6s ease' }}>
          <AppRoutes user={user} setUser={setUser} />
        </div>
      </div>
    </BrowserRouter>
  )
}