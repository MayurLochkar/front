import React from 'react';

export default function Navbar() {
  return (
    <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)' }}>
      <div style={{ fontWeight: '900', letterSpacing: '4px', color: 'var(--cyan)', fontSize: '1.5rem' }}>NEXUS.HACK</div>
      <div style={{ display: 'flex', gap: '30px', fontFamily: 'monospace', color: '#888' }}>
        <span style={{ cursor: 'pointer', color: '#fff' }}>[ Dashboard ]</span>
        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Analytics</span>
        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Networks</span>
      </div>
    </nav>
  );
}