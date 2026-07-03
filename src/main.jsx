import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// ✅ AGREGAR ESTO PARA DEBUG EN ANDROID
if (import.meta.env.MODE === 'production') {
  import('eruda').then(eruda => eruda.default.init())
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)