import React from 'react';
import Navbar from '../components/Navbar';
import FloatingDock from '../components/FloatingDock';

export default function MainPage({ user, onLogout }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10 }}>
      <Navbar />
      <div style={{ flex: 1, padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h1 style={{ fontSize: '5rem', color: 'var(--cyan)', margin: 0, textTransform: 'uppercase', letterSpacing: '5px' }}>
          Welcome, {user.name}
        </h1>
        <p style={{ color: '#888', marginTop: '10px', fontFamily: 'monospace', fontSize: '1.2rem' }}>
          Status: Online | Role: {user.role}
        </p>
        
        <div style={{ marginTop: '50px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', width: '80%', maxWidth: '1000px' }}>
          {[1,2,3].map(i => (
            <div key={i} style={{ padding: '30px', border: '1px solid #333', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
              <h3 style={{ margin: '0 0 10px 0', color: 'var(--magenta)' }}>Module {i}</h3>
              <div style={{ height: '4px', width: '40px', background: 'var(--cyan)', marginBottom: '15px' }} />
              <p style={{ color: '#aaa', fontSize: '0.9rem', lineHeight: '1.6' }}>
                System diagnostic and data analytics node functioning at optimal capacity.
              </p>
            </div>
          ))}
        </div>

        <button 
          onClick={onLogout}
          style={{ marginTop: '60px', padding: '12px 35px', background: 'transparent', color: 'var(--magenta)', border: '1px solid var(--magenta)', cursor: 'pointer', letterSpacing: '2px' }}
        >
          DISCONNECT
        </button>
      </div>
      <FloatingDock />
    </div>
  );
}