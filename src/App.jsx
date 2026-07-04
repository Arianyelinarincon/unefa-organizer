import { useState, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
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

// ✅ NOTIFICACIONES
import { escucharNotificaciones } from '@/lib/notificaciones';

// ============================================================
// ✅ COMPONENTE PARA MANEJAR EL BOTÓN ATRÁS EN ANDROID
// ============================================================
function BackButtonHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleBackButton = (event) => {
      // Si hay un modal abierto, cerrarlo
      const modal = document.querySelector('.fixed.inset-0.z-50');
      if (modal) {
        const closeBtn = modal.querySelector('button:last-child');
        if (closeBtn) {
          closeBtn.click();
        }
        event.preventDefault();
        return;
      }

      // Si estamos en login o root, preguntar si quiere salir
      if (location.pathname === '/login' || location.pathname === '/') {
        if (window.confirm('¿Salir de UNEFA Organizer?')) {
          if (navigator.app && navigator.app.exitApp) {
            navigator.app.exitApp();
          } else {
            window.close();
          }
        }
        event.preventDefault();
        return;
      }

      // Si estamos en dashboard, preguntar si quiere salir
      if (location.pathname === '/dashboard') {
        if (window.confirm('¿Salir de UNEFA Organizer?')) {
          if (navigator.app && navigator.app.exitApp) {
            navigator.app.exitApp();
          } else {
            window.close();
          }
        }
        event.preventDefault();
        return;
      }

      // En cualquier otra página, navegar hacia atrás
      navigate(-1);
      event.preventDefault();
    };

    document.addEventListener('backbutton', handleBackButton);
    return () => document.removeEventListener('backbutton', handleBackButton);
  }, [navigate, location]);

  return children;
}

// ============================================================
// ✅ COMPONENTE PRINCIPAL
// ============================================================
function App() {
  const [perfilActivo, setPerfilActivo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // ✅ ESCUCHAR NOTIFICACIONES EN SEGUNDO PLANO
  useEffect(() => {
    escucharNotificaciones();
  }, []);

  useEffect(() => {
    try {
      const perfil = getPerfilActivo();
      setPerfilActivo(perfil);
    } catch (err) {
      console.error('Error cargando perfil:', err);
      setError(err);
    } finally {
      setCargando(false);
    }
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-500">⚠️ Error</h2>
          <p className="text-muted-foreground mt-2">No se pudo cargar el perfil</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-white rounded-lg"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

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
      <Router>
        <BackButtonHandler>
          <ScrollToTop />
          <Routes>
            <Route path="/login" element={<LoginPerfiles />} />
            <Route 
              path="/" 
              element={
                perfilActivo ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
              } 
            />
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
              </Route>
            ) : (
              <Route path="*" element={<Navigate to="/login" replace />} />
            )}
          </Routes>
          <Toaster />
        </BackButtonHandler>
      </Router>
    </QueryClientProvider>
  );
}

export default App;