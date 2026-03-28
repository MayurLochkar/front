import React from 'react';

export default function FloatingDock() {
  return (
    <div style={{ position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,15,15,0.8)', padding: '15px 30px', borderRadius: '40px', display: 'flex', gap: '30px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 100, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
      {['Terminal', 'Logs', 'Settings', 'Deploy'].map((t, idx) => (
        <button key={t} style={{ background: 'transparent', color: idx === 0 ? 'var(--cyan)' : '#888', border: 'none', cursor: 'pointer', fontSize: '1rem', fontFamily: 'monospace' }}>
          {t}
        </button>
      ))}
    </div>
  );
}