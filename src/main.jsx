import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// ============================================================
// 🐞 SISTEMA DE LOGS CON BOTÓN FLOTANTE (ACTIVADO)
// ============================================================

const LogDisplay = () => {
  const [logs, setLogs] = useState([]);
  const [visible, setVisible] = useState(false);
  const [minimizado, setMinimizado] = useState(false);

  useEffect(() => {
    const originalConsole = { ...console };
    
    const addLog = (level, ...args) => {
      let message = args.map(a => {
        if (typeof a === 'object') {
          try {
            return JSON.stringify(a, null, 2);
          } catch {
            return String(a);
          }
        }
        return String(a);
      }).join(' ');
      
      if (message.length > 500) {
        message = message.substring(0, 500) + '...';
      }
      
      setLogs(prev => {
        const newLogs = [...prev, { level, message, time: new Date().toLocaleTimeString() }];
        if (newLogs.length > 50) {
          return newLogs.slice(-50);
        }
        return newLogs;
      });
      
      if (originalConsole[level]) {
        originalConsole[level](...args);
      }
    };
    
    console.log = (...args) => addLog('log', ...args);
    console.error = (...args) => addLog('error', ...args);
    console.warn = (...args) => addLog('warn', ...args);
    console.info = (...args) => addLog('info', ...args);
    console.debug = (...args) => addLog('debug', ...args);
    
    window.addEventListener('error', function(event) {
      const message = event.message || event.error?.message || 'Error desconocido';
      addLog('error', `🔴 GLOBAL: ${message}`);
      return false;
    });
    
    window.addEventListener('unhandledrejection', function(event) {
      const message = event.reason?.message || String(event.reason);
      addLog('error', `⚠️ PROMESA: ${message}`);
      return false;
    });
    
    return () => {
      console.log = originalConsole.log;
      console.error = originalConsole.error;
      console.warn = originalConsole.warn;
      console.info = originalConsole.info;
      console.debug = originalConsole.debug;
    };
  }, []);

  // ===== BOTÓN FLOTANTE PARA ABRIR =====
  if (!visible) {
    return (
      <button
        onClick={() => setVisible(true)}
        style={{
          position: 'fixed',
          bottom: 80,
          right: 16,
          zIndex: 999999,
          background: '#1a1a2e',
          color: '#00ff41',
          border: '2px solid #00ff41',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          fontSize: '20px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'monospace',
          touchAction: 'manipulation',
          userSelect: 'none'
        }}
      >
        🐞
      </button>
    );
  }

  // ===== PANEL DE LOGS =====
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 999999,
      background: 'rgba(0,0,0,0.92)',
      color: '#00ff41',
      fontFamily: 'monospace',
      fontSize: '11px',
      borderBottom: '2px solid #00ff41',
      maxHeight: minimizado ? '40px' : '300px',
      overflow: 'hidden',
      transition: 'max-height 0.3s ease'
    }}>
      {/* Barra de título */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '6px 12px',
        background: '#0d0d1a',
        borderBottom: '1px solid #1a1a3e',
        cursor: 'pointer'
      }}
      onClick={() => setMinimizado(!minimizado)}
      >
        <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#00ff41' }}>
          📋 LOGS ({logs.length})
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span style={{ fontSize: '10px', color: '#666' }}>
            {minimizado ? '▼' : '▲'}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setVisible(false);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#ff4444',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              padding: '0 4px'
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Contenido de logs */}
      {!minimizado && (
        <div style={{
          overflowY: 'auto',
          maxHeight: '260px',
          padding: '4px 8px'
        }}>
          {logs.length === 0 ? (
            <div style={{ color: '#666', padding: '10px', textAlign: 'center' }}>
              📡 Esperando logs...
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} style={{ 
                color: log.level === 'error' ? '#ff4444' : 
                       log.level === 'warn' ? '#ffaa00' : 
                       log.level === 'info' ? '#44aaff' :
                       '#00ff41',
                borderBottom: '1px solid rgba(255,255,255,0.03)',
                padding: '2px 0',
                fontSize: '10px',
                lineHeight: '1.4',
                wordBreak: 'break-all'
              }}>
                <span style={{ color: '#888', fontSize: '9px' }}>[{log.time}]</span>
                {' '}
                <span>{log.message}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================
// 🚀 RENDERIZAR APP
// ============================================================

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <LogDisplay />
    <App />
  </React.StrictMode>
);