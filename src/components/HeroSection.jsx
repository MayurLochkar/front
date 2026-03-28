import React, { useRef, useEffect } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'

export default function HeroSection() {
  const canvasRef  = useRef(null)
  const sectionRef = useRef(null)
  const contentRef = useRef(null)

  // Three.js scene
  useEffect(() => {
    const canvas   = canvasRef.current
    if (!canvas) return
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
    camera.position.z = 6

    // ── Star Field ──
    const starCount = 4000
    const starGeo   = new THREE.BufferGeometry()
    const starPos   = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount * 3; i++) {
      starPos[i] = (Math.random() - 0.5) * 80
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    const starMat  = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.7 })
    const stars    = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // ── Constellation Lines ──
    const lineCount  = 30
    const linePts    = []
    const nodePositions = []
    for (let i = 0; i < 60; i++) {
      nodePositions.push(new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 4
      ))
    }
    for (let i = 0; i < lineCount; i++) {
      const a = nodePositions[Math.floor(Math.random() * nodePositions.length)]
      const b = nodePositions[Math.floor(Math.random() * nodePositions.length)]
      if (a.distanceTo(b) < 4) {
        linePts.push(a, b)
      }
    }
    if (linePts.length > 0) {
      const lineGeo  = new THREE.BufferGeometry().setFromPoints(linePts)
      const lineMat  = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.12 })
      const lines    = new THREE.LineSegments(lineGeo, lineMat)
      scene.add(lines)
    }

    // ── Node Particles ──
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodePositions)
    const nodeMat = new THREE.PointsMaterial({ color: 0x00f0ff, size: 0.08, transparent: true, opacity: 0.6 })
    const nodes   = new THREE.Points(nodeGeo, nodeMat)
    scene.add(nodes)

    // ── Wireframe Icosahedron ──
    const icoGeo  = new THREE.IcosahedronGeometry(1.8, 1)
    const icoMat  = new THREE.MeshBasicMaterial({ color: 0x7b2fff, wireframe: true, transparent: true, opacity: 0.15 })
    const ico     = new THREE.Mesh(icoGeo, icoMat)
    ico.position.x = 3
    scene.add(ico)

    // ── Second Wireframe ──
    const ico2Geo = new THREE.TorusKnotGeometry(1, 0.3, 100, 16)
    const ico2Mat = new THREE.MeshBasicMaterial({ color: 0xff006e, wireframe: true, transparent: true, opacity: 0.08 })
    const ico2    = new THREE.Mesh(ico2Geo, ico2Mat)
    ico2.position.x = -3.5
    ico2.position.y = 0.5
    scene.add(ico2)

    // ── Colored Particles ──
    const partCount = 800
    const partGeo   = new THREE.BufferGeometry()
    const partPos   = new Float32Array(partCount * 3)
    const partCol   = new Float32Array(partCount * 3)
    for (let i = 0; i < partCount * 3; i += 3) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(Math.random() * 2 - 1)
      const r     = 2 + Math.random() * 4
      partPos[i]   = r * Math.sin(phi) * Math.cos(theta)
      partPos[i+1] = r * Math.sin(phi) * Math.sin(theta)
      partPos[i+2] = r * Math.cos(phi)
      const t      = Math.random()
      partCol[i]   = t < 0.33 ? 0     : t < 0.66 ? 0.48 : 1
      partCol[i+1] = t < 0.33 ? 0.94  : t < 0.66 ? 0    : 0
      partCol[i+2] = t < 0.33 ? 1     : t < 0.66 ? 1    : 0.43
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3))
    partGeo.setAttribute('color',    new THREE.BufferAttribute(partCol, 3))
    const partMat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.6 })
    const parts   = new THREE.Points(partGeo, partMat)
    scene.add(parts)

    // Mouse parallax
    let targetX = 0, targetY = 0
    const onMouse = (e) => {
      targetX = (e.clientX / window.innerWidth  - 0.5) * 0.5
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.5
    }
    window.addEventListener('mousemove', onMouse)

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    let rafId
    const clock = new THREE.Clock()
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      stars.rotation.y = t * 0.005
      nodes.rotation.y = t * 0.01
      ico.rotation.x   = t * 0.008
      ico.rotation.y   = t * 0.012
      ico2.rotation.x  = t * 0.01
      ico2.rotation.z  = t * 0.008
      parts.rotation.y = t * 0.005

      camera.position.x += (targetX - camera.position.x) * 0.04
      camera.position.y += (-targetY - camera.position.y) * 0.04

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
    }
  }, [])

  // GSAP intro
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    const tl = gsap.timeline({ delay: 0.3 })
    tl.to(el.querySelector('.hero-eyebrow'), { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
      .to(el.querySelector('.hero-title'),   { opacity: 1, y: 0, duration: 1,   ease: 'power3.out' }, '-=0.4')
      .to(el.querySelector('.hero-sub'),     { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
      .to(el.querySelector('.hero-btns'),    { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
    gsap.set(['.hero-eyebrow','.hero-title','.hero-sub','.hero-btns'], { y: 30 })
  }, [])

  const scrollTo = (href) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" id="hero" ref={sectionRef} aria-label="Hero">
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />

      {/* Gradient overlay */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(5,5,16,0.6) 100%)',
        pointerEvents: 'none',
      }} />

      {/* Content */}
      <div className="hero-content" ref={contentRef}>
        <div className="hero-eyebrow">
          <span style={{ color: 'var(--magenta)' }}>▌</span>
          &nbsp; INTERNATIONAL HACKATHON 2025 &nbsp;
          <span style={{ color: 'var(--magenta)' }}>▐</span>
        </div>
        <h1 className="hero-title glitch" data-text="HACK THE">
          <span className="line1">HACK THE</span>
          <span className="line2">FUTURE</span>
        </h1>
        <p className="hero-sub">
          48 hours. 500+ hackers. One mission — Build the systems that will reshape civilization.
          Welcome to the most intense cyberpunk coding experience on the planet.
        </p>
        <div className="hero-btns">
          <button className="cyber-btn" onClick={() => scrollTo('#register')} data-hover>
            ⚡ Register Now
          </button>
          <button className="cyber-btn-outline cyber-btn" onClick={() => scrollTo('#about')} data-hover>
            Explore
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="hero-stats" aria-label="Hackathon statistics">
        {[
          { num: '500+',   label: 'Hackers'   },
          { num: '₹2L+',   label: 'Prizes'    },
          { num: '48H',    label: 'Duration'  },
          { num: '6',      label: 'Tracks'    },
        ].map(({ num, label }) => (
          <div key={label} className="hero-stat">
            <span className="num">{num}</span>
            <span className="label">{label}</span>
          </div>
        ))}
      </div>

      <div className="hero-scroll-hint" aria-hidden="true">scroll</div>
    </section>
  )
}