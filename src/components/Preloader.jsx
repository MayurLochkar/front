import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function Preloader({ onComplete }) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        // Fade out entire preloader
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 0.5,
          onComplete: () => onComplete()
        });
      }
    });

    tl.to(barRef.current, {
      scaleX: 1,
      duration: 1.5,
      ease: 'power3.inOut'
    })
    .to(textRef.current, {
      opacity: 0,
      y: -20,
      duration: 0.3
    }, "-=0.2");

  }, [onComplete]);

  return (
    <div ref={containerRef} style={{
      position: 'fixed',
      inset: 0,
      background: '#050505',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#fff'
    }}>
      <h1 ref={textRef} style={{ fontSize: '2rem', marginBottom: '20px', letterSpacing: '8px' }}>NEXUS</h1>
      <div style={{ width: '200px', height: '2px', background: '#333', overflow: 'hidden' }}>
        <div ref={barRef} style={{ width: '100%', height: '100%', background: 'var(--cyan)', transform: 'scaleX(0)', transformOrigin: 'left' }} />
      </div>
    </div>
  );
}