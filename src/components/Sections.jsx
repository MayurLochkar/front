import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FloatingDock from './FloatingDock'

gsap.registerPlugin(ScrollTrigger)

/* ════════ ABOUT ════════ */
function AboutSection() {
  const sectionRef = useRef(null)
  const canvasRef  = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    // Mask reveal for title
    gsap.fromTo(el.querySelector('.mask-reveal'), {
      clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)',
    }, {
      clipPath: 'polygon(0 0%, 100% 0%, 100% 100%, 0 100%)',
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 70%',
      }
    })

    // Stats counter
    const stats = el.querySelectorAll('.about-stat-num')
    stats.forEach(s => {
      const target = parseInt(s.getAttribute('data-val'))
      if (!isNaN(target)) {
        gsap.fromTo({ val: 0 }, { val: target }, {
          duration: 2,
          ease: 'power2.out',
          onUpdate() { s.textContent = Math.round(this.targets()[0].val) + (s.getAttribute('data-suffix') || '') },
          scrollTrigger: { trigger: el, start: 'top 60%' }
        })
      }
    })

    // About text paragraphs
    gsap.fromTo(el.querySelectorAll('.about-text p'), {
      opacity: 0, y: 30
    }, {
      opacity: 1, y: 0,
      stagger: 0.2,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el.querySelector('.about-text'), start: 'top 70%' }
    })
  }, [])

  // WebGL shader background in about visual
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setSize(canvas.offsetWidth || 500, canvas.offsetHeight || 400)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, (canvas.offsetWidth||500)/(canvas.offsetHeight||400), 0.1, 10)
    camera.position.z = 3

    // Shader material
    const geo = new THREE.PlaneGeometry(6, 4, 1, 1)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        u_time:       { value: 0 },
        u_resolution: { value: new THREE.Vector2(canvas.offsetWidth||500, canvas.offsetHeight||400) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform vec2 u_resolution;
        varying vec2 vUv;

        float grid(vec2 uv, float size) {
          vec2 g = fract(uv * size);
          float line = min(g.x, g.y);
          return smoothstep(0.0, 0.04, line);
        }

        void main() {
          vec2 uv = vUv;
          float g = grid(uv + u_time * 0.02, 12.0);
          float pulse = sin(uv.x * 6.28 + u_time) * 0.5 + 0.5;
          vec3 col = mix(vec3(0.0, 0.94, 1.0), vec3(0.48, 0.0, 1.0), uv.x);
          col *= (1.0 - g) * 0.25 * pulse;
          float alpha = (1.0 - g) * 0.3 * (0.5 + 0.5 * sin(u_time + uv.y * 3.14));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    })
    const plane = new THREE.Mesh(geo, mat)
    scene.add(plane)

    let rafId
    const clock = new THREE.Clock()
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      mat.uniforms.u_time.value = clock.getElapsedTime()
      renderer.render(scene, camera)
    }
    animate()

    return () => { cancelAnimationFrame(rafId); renderer.dispose() }
  }, [])

  return (
    <section className="section cyber-grid" id="about" ref={sectionRef}>
      <div className="about-grid">
        <div className="about-text">
          <div className="section-label">About the Event</div>
          <h2 className="section-title mask-reveal">
            What is<br />NEXUS HACK?
          </h2>
          <p>NEXUS HACK 2025 is an international 48-hour hackathon designed for innovators, engineers, and visionaries who dare to push the limits of technology. Set in a cyberpunk universe of raw code and neon light.</p>
          <p>Teams of up to 4 members will compete across 6 specialized tracks, mentored by industry leaders and evaluated by a panel of global tech experts. This isn't just a competition — it's a proving ground.</p>
          <p style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
            // JUNE 14-16, 2025 — ONLINE + OFFLINE HYBRID
          </p>
          <div className="about-stats">
            {[
              { val: 500, suffix: '+', label: 'Registered Hackers' },
              { val: 40,  suffix: '+', label: 'Expert Mentors'     },
              { val: 6,   suffix: '',  label: 'Tracks / Themes'    },
              { val: 48,  suffix: 'H', label: 'Non-Stop Hacking'   },
            ].map(({ val, suffix, label }) => (
              <div key={label} className="about-stat-card glass-card">
                <span className="about-stat-num" data-val={val} data-suffix={suffix}>0{suffix}</span>
                <span className="about-stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="about-visual">
          <canvas ref={canvasRef} className="about-canvas" aria-hidden="true" />
          {/* Rotating text ring */}
          <svg viewBox="0 0 200 200" style={{ position: 'absolute', width: '250px', height: '250px', opacity: 0.4 }} aria-hidden="true">
            <defs>
              <path id="ring" d="M 100,100 m -80,0 a 80,80 0 1,1 160,0 a 80,80 0 1,1 -160,0" />
            </defs>
            <text fill="#00f0ff" fontSize="9" fontFamily="Share Tech Mono" letterSpacing="4">
              <textPath href="#ring">
                NEXUS HACK 2025 ✦ BUILD ✦ BREAK ✦ EVOLVE ✦ NEXUS HACK 2025 ✦ BUILD ✦ BREAK ✦
              </textPath>
            </text>
            <animateTransform
              attributeType="xml"
              attributeName="transform"
              type="rotate"
              from="0 100 100"
              to="360 100 100"
              dur="20s"
              repeatCount="indefinite"
            />
          </svg>
        </div>
      </div>
    </section>
  )
}

/* ════════ TRACKS ════════ */
const TRACKS = [
  { icon: '🤖', name: 'AI & Machine Learning', desc: 'Build intelligent systems, neural networks, and autonomous agents that redefine human-machine interaction.', color: 'var(--cyan)' },
  { icon: '⛓', name: 'Blockchain & Web3',       desc: 'Decentralized protocols, smart contracts, DeFi applications, and the next evolution of the internet.', color: 'var(--purple)' },
  { icon: '🛡', name: 'Cybersecurity',           desc: 'Offensive and defensive security tools, zero-trust architectures, and threat intelligence systems.', color: 'var(--magenta)' },
  { icon: '🔌', name: 'IoT & Robotics',          desc: 'Connected devices, autonomous robots, edge computing, and real-world cyber-physical systems.', color: 'var(--green)' },
  { icon: '🥽', name: 'AR/VR & Metaverse',       desc: 'Immersive experiences, spatial computing, digital twins, and the architecture of virtual worlds.', color: '#f7f700' },
  { icon: '🌍', name: 'GreenTech',               desc: 'Sustainable solutions, climate tech, clean energy optimization, and eco-conscious innovation.', color: '#00ff88' },
]

function TracksSection() {
  const sectionRef = useRef(null)
  const cardRefs   = useRef([])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    gsap.fromTo(el.querySelectorAll('.track-card'), {
      opacity: 0, y: 50, scale: 0.95
    }, {
      opacity: 1, y: 0, scale: 1,
      stagger: 0.1,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: el.querySelector('.tracks-grid'), start: 'top 70%' }
    })
  }, [])

  // 3D Tilt on mouse
  const onMouseMove = (e, i) => {
    const card = cardRefs.current[i]
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x    = ((e.clientX - rect.left) / rect.width  - 0.5) * 20
    const y    = ((e.clientY - rect.top ) / rect.height - 0.5) * -20
    card.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${y}deg) scale(1.03)`
  }
  const onMouseLeave = (i) => {
    const card = cardRefs.current[i]
    if (card) card.style.transform = 'perspective(600px) rotateY(0deg) rotateX(0deg) scale(1)'
  }

  return (
    <section className="section" id="tracks" ref={sectionRef}
      style={{ background: 'linear-gradient(180deg, var(--bg) 0%, var(--bg2) 100%)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="section-label">Competition Tracks</div>
        <h2 className="section-title">Choose Your<br /><span style={{ color: 'var(--magenta)' }}>Battleground</span></h2>
        <div className="tracks-grid">
          {TRACKS.map(({ icon, name, desc, color }, i) => (
            <div
              key={name}
              className="track-card glass-card tilt-card"
              ref={el => cardRefs.current[i] = el}
              onMouseMove={e => onMouseMove(e, i)}
              onMouseLeave={() => onMouseLeave(i)}
              data-hover
              style={{ borderColor: `${color}30`, transition: 'transform 0.15s ease, box-shadow 0.3s' }}
            >
              <span className="track-icon" style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{icon}</span>
              <div className="track-name" style={{ color }}>{name}</div>
              <p className="track-desc">{desc}</p>
              <div className="track-corner" style={{ borderColor: color }} aria-hidden="true" />
              {/* Track number */}
              <div style={{
                position: 'absolute', top: '16px', right: '16px',
                fontFamily: 'var(--font-mono)', fontSize: '0.6rem',
                color: `${color}60`, letterSpacing: '0.1em',
              }} aria-hidden="true">T-{String(i+1).padStart(2,'0')}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════ TIMELINE ════════ */
const EVENTS = [
  { date: 'MAY 01, 2025', title: 'Registration Opens',   desc: 'Portal live — form your team and choose your track. Early registrations get exclusive merch.' },
  { date: 'MAY 25, 2025', title: 'Team Formation',        desc: 'Use our matchmaking platform to find co-hackers. Max 4 members, min 1 per team.' },
  { date: 'JUN 01, 2025', title: 'Idea Submission',       desc: 'Submit your concept document. Top 100 teams receive mentorship access and resources.' },
  { date: 'JUN 10, 2025', title: 'Registration Closes',   desc: 'Final deadline for participation. Payment and verification must be completed.' },
  { date: 'JUN 14, 2025', title: 'Hackathon Begins',      desc: 'Kickoff ceremony, sponsor talks, and the 48-hour clock starts. May the best code win.' },
  { date: 'JUN 16, 2025', title: 'Presentations & Demo',  desc: 'Live demos to judges. Top 10 teams present on the main stage. Results announced.' },
]

function TimelineSection() {
  const sectionRef = useRef(null)
  const lineRef    = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    // SVG path draw
    const path = el.querySelector('.timeline-line-path')
    if (path) {
      const len = 600
      gsap.fromTo(path, { strokeDashoffset: len }, {
        strokeDashoffset: 0,
        duration: 2,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom 60%', scrub: 1 }
      })
    }

    // Items animate in
    gsap.fromTo(el.querySelectorAll('.timeline-item'), {
      opacity: 0, x: 40
    }, {
      opacity: 1, x: 0,
      stagger: 0.15,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: el.querySelector('.timeline-wrap'), start: 'top 65%' }
    })
  }, [])

  return (
    <section className="section cyber-grid" id="timeline" ref={sectionRef}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="section-label">Schedule</div>
        <h2 className="section-title">Event <span style={{ color: 'var(--purple)' }}>Timeline</span></h2>
        <div className="timeline-wrap" ref={lineRef}>
          {/* SVG Line */}
          <div className="timeline-svg-wrap" aria-hidden="true">
            <svg width="2" height="100%" viewBox="0 0 2 600" preserveAspectRatio="none"
              style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: '2px' }}>
              <path
                className="timeline-line-path"
                d="M1,0 L1,600"
                stroke="url(#lineGrad)"
                strokeWidth="2"
                fill="none"
                strokeDasharray="600"
                strokeDashoffset="600"
              />
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#00f0ff" />
                  <stop offset="50%"  stopColor="#7b2fff" />
                  <stop offset="100%" stopColor="#ff006e" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          {EVENTS.map(({ date, title, desc }, i) => (
            <div key={title} className="timeline-item">
              <div className="timeline-dot" style={{
                borderColor: i < 2 ? 'var(--cyan)' : i < 4 ? 'var(--purple)' : 'var(--magenta)',
                boxShadow: i < 2 ? 'var(--glow-cyan)' : i < 4 ? 'var(--glow-purple)' : 'var(--glow-magenta)',
              }} aria-hidden="true" />
              <div className="timeline-date">{date}</div>
              <div className="timeline-info">
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════ PRIZES ════════ */
function PrizesSection() {
  const sectionRef = useRef(null)
  const cardRefs   = useRef([])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    gsap.fromTo(el.querySelectorAll('.prize-card'), {
      opacity: 0, y: 60, scale: 0.9
    }, {
      opacity: 1, y: 0, scale: 1,
      stagger: 0.15,
      duration: 0.9,
      ease: 'back.out(1.5)',
      scrollTrigger: { trigger: el.querySelector('.prizes-grid'), start: 'top 65%' }
    })
  }, [])

  // Magnetic effect
  const onMouseMove = (e, i) => {
    const card = cardRefs.current[i]
    if (!card) return
    const rect = card.getBoundingClientRect()
    const cx   = rect.left + rect.width  / 2
    const cy   = rect.top  + rect.height / 2
    const dx   = (e.clientX - cx) * 0.08
    const dy   = (e.clientY - cy) * 0.08
    card.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`
    if (i === 0) card.style.transform = `translate(${dx}px, ${dy - 20}px) scale(1.03)`
  }
  const onMouseLeave = (i) => {
    const card = cardRefs.current[i]
    if (card) card.style.transform = i === 0 ? 'translateY(-20px)' : 'none'
  }

  const prizes = [
    { rank: 'RUNNER-UP',   trophy: '🥈', amt: '₹50,000',  suffix: '2nd Place', perks: ['Cash Prize', 'Internship Offers', 'Swag Kit', 'Certificates'], cls: 'second' },
    { rank: 'CHAMPION',    trophy: '🏆', amt: '₹1,00,000', suffix: '1st Place', perks: ['Cash Prize', 'Job Opportunities', 'MacBook Pro', 'Trophy + Medals', 'Global Recognition'], cls: 'first' },
    { rank: '3rd PLACE',   trophy: '🥉', amt: '₹25,000',  suffix: '3rd Place', perks: ['Cash Prize', 'Internship Offers', 'Swag Kit', 'Certificates'], cls: 'third' },
  ]

  return (
    <section className="section" id="prizes" ref={sectionRef}
      style={{ background: 'linear-gradient(180deg, var(--bg2) 0%, var(--bg) 100%)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="section-label">Rewards</div>
        <h2 className="section-title">The <span style={{ color: 'var(--yellow)', textShadow: '0 0 20px rgba(247,247,0,0.5)' }}>Prize Pool</span></h2>
        <p style={{ color: 'var(--text2)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', letterSpacing: '0.2em', marginBottom: '20px' }}>
          TOTAL VALUE: ₹2,00,000+ IN CASH + EXCLUSIVE REWARDS
        </p>
        <div className="prizes-grid">
          {prizes.map(({ rank, trophy, amt, suffix, perks, cls }, i) => (
            <div
              key={rank}
              className={`prize-card glass-card ${cls}`}
              ref={el => cardRefs.current[i] = el}
              onMouseMove={e => onMouseMove(e, i)}
              onMouseLeave={() => onMouseLeave(i)}
              data-hover
              style={{ transition: 'transform 0.2s ease, box-shadow 0.3s' }}
            >
              <div className="prize-rank" style={{ color: cls === 'first' ? 'var(--yellow)' : cls === 'third' ? '#ff8c42' : 'var(--text2)' }}>
                {rank}
              </div>
              <span className="prize-trophy" role="img" aria-label={rank}>{trophy}</span>
              <span className="prize-amt">{amt}</span>
              <span className="prize-label">{suffix}</span>
              <ul className="prize-perks" aria-label={`${rank} perks`}>
                {perks.map(p => <li key={p}>{p}</li>)}
              </ul>
              {cls === 'first' && (
                <div aria-hidden="true" style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                  background: 'linear-gradient(90deg, transparent, var(--yellow), transparent)',
                  boxShadow: '0 0 12px rgba(247,247,0,0.5)',
                }} />
              )}
            </div>
          ))}
        </div>

        {/* Track prizes */}
        <div style={{ marginTop: '60px', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text2)', letterSpacing: '0.2em', marginBottom: '20px' }}>
            ALSO WINNING
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            {['Best AI Project', 'Best Web3 Project', 'Best Security Tool', 'Best IoT Build', 'Best UX Design', 'Best Beginner'].map(award => (
              <div key={award} className="glass-card" style={{
                padding: '10px 20px',
                fontFamily: 'var(--font-display)',
                fontSize: '0.7rem',
                color: 'var(--cyan)',
                letterSpacing: '0.08em',
                borderColor: 'rgba(0,240,255,0.15)',
              }}>{award} — ₹10,000</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ════════ FAQ ════════ */
const FAQS = [
  { q: 'Who can participate in NEXUS HACK 2025?',        a: 'Anyone! Students, professionals, solo hackers, or teams of up to 4. All skill levels welcome — from beginners to senior engineers.' },
  { q: 'Is there a registration fee?',                    a: 'No — participation is completely free. We believe talent should never be gated by a paywall.' },
  { q: 'Can I participate online?',                       a: 'Yes! NEXUS HACK is a hybrid event. You can participate fully online or visit our physical hub locations in major cities.' },
  { q: 'What do I need to bring or prepare?',            a: 'Just your laptop, creativity, and energy. We provide cloud credits, APIs, mentors, food (at physical venues), and all the tools you need.' },
  { q: 'How are projects judged?',                        a: 'Projects are evaluated on Innovation (30%), Technical Complexity (25%), Impact & Feasibility (25%), and Presentation Quality (20%).' },
  { q: 'Can I use AI tools like ChatGPT or GitHub Copilot?', a: 'Absolutely. Using AI tools is encouraged — but you must build something original. Submitting AI-generated code as-is will be disqualified.' },
  { q: 'When will winners be announced?',                 a: 'Winners are announced live at the closing ceremony on June 16, 2025. Results are also emailed and posted on our website.' },
]

function FAQSection() {
  const [open, setOpen] = useState(null)
  const sectionRef      = useRef(null)
  const answerRefs      = useRef([])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    gsap.fromTo(el.querySelectorAll('.faq-item'), {
      opacity: 0, y: 20
    }, {
      opacity: 1, y: 0,
      stagger: 0.08,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el.querySelector('.faq-list'), start: 'top 70%' }
    })
  }, [])

  const toggle = (i) => {
    const next = open === i ? null : i
    setOpen(next)
    const answer = answerRefs.current[i]
    if (answer) {
      gsap.to(answer, {
        maxHeight: next === i ? answer.scrollHeight : 0,
        duration: 0.4,
        ease: 'power2.inOut',
      })
    }
  }

  return (
    <section className="section cyber-grid" id="faq" ref={sectionRef}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="section-label">Support</div>
        <h2 className="section-title">Frequently Asked <span style={{ color: 'var(--green)' }}>Questions</span></h2>
        <div className="faq-list">
          {FAQS.map(({ q, a }, i) => (
            <div key={q} className="faq-item">
              <button
                className={`faq-question ${open === i ? 'open' : ''}`}
                onClick={() => toggle(i)}
                aria-expanded={open === i}
                aria-controls={`faq-answer-${i}`}
              >
                <span>{q}</span>
                <span className="faq-icon" aria-hidden="true">+</span>
              </button>
              <div
                id={`faq-answer-${i}`}
                className="faq-answer"
                ref={el => answerRefs.current[i] = el}
                role="region"
              >
                <p>{a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════ CONTACT / REGISTER ════════ */
function ContactSection() {
  const sectionRef = useRef(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    gsap.fromTo(el.querySelector('.contact-grid'), {
      opacity: 0, y: 40
    }, {
      opacity: 1, y: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 65%' }
    })
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const tl = gsap.timeline()
    tl.to(e.target, { scale: 0.98, duration: 0.1 })
      .to(e.target, { scale: 1, duration: 0.2 })
    setSubmitted(true)
  }

  return (
    <section className="section" id="register" ref={sectionRef}
      style={{ background: 'linear-gradient(180deg, var(--bg2) 0%, var(--bg3) 100%)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="section-label">Join the Hackathon</div>
        <h2 className="section-title">Register / <span style={{ color: 'var(--magenta)' }}>Contact Us</span></h2>

        {submitted ? (
          <div style={{
            textAlign: 'center', padding: '80px 20px',
            fontFamily: 'var(--font-display)', fontSize: '1.5rem',
            color: 'var(--cyan)', textShadow: 'var(--glow-cyan)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚡</div>
            TRANSMISSION RECEIVED
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text2)', marginTop: '16px', fontWeight: 'normal' }}>
              We'll contact you at your registered email within 24 hours.
            </p>
          </div>
        ) : (
          <div className="contact-grid">
            <div className="contact-info">
              <h3>Join 500+ Hackers</h3>
              <p>Participate in the most intense cyberpunk hackathon of 2025. 48 hours, world-class mentors, and life-changing prizes await.</p>
              {[
                { icon: '📍', text: 'Hybrid — Online + Physical Hubs in 5 Cities' },
                { icon: '📅', text: 'June 14–16, 2025' },
                { icon: '📧', text: 'hello@nexushack.io' },
                { icon: '💬', text: 'Discord: discord.gg/nexushack' },
                { icon: '🐦', text: '@nexushack2025' },
              ].map(({ icon, text }) => (
                <div key={text} className="contact-detail">
                  <span className="icon" role="img" aria-hidden="true">{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="c-name">Full Name *</label>
                  <input id="c-name" type="text" placeholder="Your name" required />
                </div>
                <div className="form-group">
                  <label htmlFor="c-email">Email *</label>
                  <input id="c-email" type="email" placeholder="you@example.com" required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="c-phone">Phone</label>
                  <input id="c-phone" type="tel" placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label htmlFor="c-track">Preferred Track *</label>
                  <select id="c-track" required>
                    <option value="">Select track...</option>
                    {['AI & Machine Learning','Blockchain & Web3','Cybersecurity','IoT & Robotics','AR/VR & Metaverse','GreenTech'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="c-team">Team Name (if formed)</label>
                <input id="c-team" type="text" placeholder="Leave blank if solo" />
              </div>
              <div className="form-group">
                <label htmlFor="c-msg">Tell us about your idea (optional)</label>
                <textarea id="c-msg" placeholder="What are you planning to build?" />
              </div>
              <button type="submit" className="form-submit" data-hover>
                ⚡ SUBMIT REGISTRATION
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}

/* ════════ FOOTER ════════ */
function Footer({ onLogout }) {
  return (
    <footer className="footer" id="footer" aria-label="Site footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <h3>NEXUS HACK</h3>
          <p>An international hackathon pushing the boundaries of technology. 48 hours to build the future — are you ready to jack in?</p>
          <div className="footer-socials">
            {[
              { icon: '𝕏', href: '#', label: 'Twitter/X' },
              { icon: 'in', href: '#', label: 'LinkedIn' },
              { icon: 'Gh', href: '#', label: 'GitHub' },
              { icon: '▶', href: '#', label: 'YouTube' },
              { icon: '💬', href: '#', label: 'Discord' },
            ].map(({ icon, href, label }) => (
              <a key={label} href={href} className="footer-social" aria-label={label}>{icon}</a>
            ))}
          </div>
        </div>
        <div className="footer-col">
          <h4>Navigation</h4>
          <ul>
            {[['Home','#hero'],['About','#about'],['Tracks','#tracks'],['Timeline','#timeline'],['Prizes','#prizes']].map(([l,h]) => (
              <li key={l}><a href={h} onClick={e => { e.preventDefault(); document.querySelector(h)?.scrollIntoView({ behavior: 'smooth' }) }}>{l}</a></li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h4>Resources</h4>
          <ul>
            {['Hackathon Kit','Starter Templates','API Credits','Mentor Network','Past Projects','Blog'].map(l => (
              <li key={l}><a href="#">{l}</a></li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h4>Legal</h4>
          <ul>
            {['Terms of Service','Privacy Policy','Code of Conduct','Refund Policy','Sponsorship'].map(l => (
              <li key={l}><a href="#">{l}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2025 NEXUS HACK. All rights reserved. Built with ⚡ for hackers, by hackers.</p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'rgba(0,240,255,0.4)' }}>
          v2.5.1 // SYSTEM ONLINE // HACK THE FUTURE
        </p>
      </div>

      <FloatingDock onLogout={onLogout} />
    </footer>
  )
}

/* ════════ DEFAULT EXPORT ════════ */
export default function Sections({ onLogout }) {
  return (
    <>
      <AboutSection />
      <TracksSection />
      <TimelineSection />
      <PrizesSection />
      <FAQSection />
      <ContactSection />
      <Footer onLogout={onLogout} />
    </>
  )
}