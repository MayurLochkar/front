import React from 'react';

export default function AuthPage({ onLogin }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', position: 'relative', zIndex: 10 }}>
      <h1 style={{ fontSize: '3rem', color: 'var(--magenta)', marginBottom: '20px', letterSpacing: '4px' }}>ACCESS RESTRICTED</h1>
      <p style={{ color: '#888', marginBottom: '40px', fontFamily: 'monospace' }}>Authenticate to access the Nexus.</p>
      <button 
        onClick={() => onLogin({ name: 'Admin', role: 'Superuser' })}
        style={{ padding: '15px 40px', background: 'var(--cyan)', color: '#000', border: 'none', fontWeight: 'bold', fontSize: '1.2rem', cursor: 'pointer', borderRadius: '4px', letterSpacing: '2px', textTransform: 'uppercase' }}
      >
        Initialize Session
      </button>
    </div>
  );
}
