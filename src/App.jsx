import { useState } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';

// Layout
import AppLayout from '@/components/layout/AppLayout';
import Onboarding from '@/components/Onboarding';
import { isOnboardingDone } from '@/lib/userProfile';

// Pages
import Dashboard from '@/pages/Dashboard';
import HorarioSemanal from '@/pages/HorarioSemanal';
import ListaTareas from '@/pages/ListaTareas';
import DetalleTarea from '@/pages/DetalleTarea';
import NuevaTarea from '@/pages/NuevaTarea';
import ListaApuntes from '@/pages/ListaApuntes';
import DetalleApunte from '@/pages/DetalleApunte';
import NuevoApunte from '@/pages/NuevoApunte';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState(isOnboardingDone());

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-xs text-muted-foreground">Cargando UNEFA Académico...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  if (!onboardingDone) {
    return <Onboarding onComplete={() => setOnboardingDone(true)} />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/horario" element={<HorarioSemanal />} />
        <Route path="/tareas" element={<ListaTareas />} />
        <Route path="/tarea/:id" element={<DetalleTarea />} />
        <Route path="/nueva-tarea" element={<NuevaTarea />} />
        <Route path="/apuntes" element={<ListaApuntes />} />
        <Route path="/apunte/:id" element={<DetalleApunte />} />
        <Route path="/nuevo-apunte" element={<NuevoApunte />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;