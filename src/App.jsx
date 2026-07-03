import React, { useState, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';

// Layout
import AppLayout from '@/components/layout/AppLayout';
import LoginPerfiles from '@/pages/LoginPerfiles';
import { getPerfilActivo } from '@/lib/perfiles';

// Pages
import Dashboard from '@/pages/Dashboard';
import ListaTareas from '@/pages/ListaTareas';
import DetalleTarea from '@/pages/DetalleTarea';
import NuevaTarea from '@/pages/NuevaTarea';
import ListaApuntes from '@/pages/ListaApuntes';
import DetalleApunte from '@/pages/DetalleApunte';
import NuevoApunte from '@/pages/NuevoApunte';
import Perfil from '@/pages/Perfil';

// ===== AGREGAR ESTOS IMPORTS =====
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import HorarioSemanal from '@/pages/HorarioSemanal';

function App() {
  const [perfilActivo, setPerfilActivo] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    console.log('🔄 App: verificando perfil...');
    const perfil = getPerfilActivo();
    console.log('📱 Perfil activo encontrado:', perfil);
    setPerfilActivo(perfil);
    setCargando(false);
  }, []);

  if (cargando) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-xs text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <ScrollToTop />
        <Routes>
          {/* Ruta de Login */}
          <Route path="/login" element={<LoginPerfiles />} />
          
          {/* Rutas de autenticación */}
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Ruta raíz */}
          <Route 
            path="/" 
            element={
              perfilActivo ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } 
          />
          
          {/* Rutas con layout (solo si hay perfil activo) */}
          {perfilActivo ? (
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tareas" element={<ListaTareas />} />
              <Route path="/tarea/:id" element={<DetalleTarea />} />
              <Route path="/nueva-tarea" element={<NuevaTarea />} />
              <Route path="/apuntes" element={<ListaApuntes />} />
              <Route path="/apunte/:id" element={<DetalleApunte />} />
              <Route path="/nuevo-apunte" element={<NuevoApunte />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/horario" element={<HorarioSemanal />} />
            </Route>
          ) : (
            <Route path="*" element={<Navigate to="/login" replace />} />
          )}
        </Routes>
        <Toaster />
      </Router>
    </QueryClientProvider>
  );
}

export default App;