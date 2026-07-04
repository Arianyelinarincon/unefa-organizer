import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutGrid, GraduationCap, BookOpen, PlusCircle, User, Palette, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

const TEMAS = {
  azul: {
    label: 'Azul',
    color: 'bg-blue-500',
    border: 'border-blue-500',
    class: '',
  },
  morado: {
    label: 'Morado',
    color: 'bg-purple-500',
    border: 'border-purple-500',
    class: 'tema-morado',
  },
  rosa: {
    label: 'Rosa',
    color: 'bg-pink-500',
    border: 'border-pink-500',
    class: 'tema-rosa',
  },
  verde: {
    label: 'Verde',
    color: 'bg-emerald-500',
    border: 'border-emerald-500',
    class: 'tema-verde',
  },
};

const navItems = [
  { to: '/', icon: LayoutGrid, label: 'Inicio' },
  { to: '/tareas', icon: GraduationCap, label: 'Tareas' },
  { to: '/apuntes', icon: BookOpen, label: 'Apuntes' },
  { to: '/perfil', icon: User, label: 'Perfil' },
];

export default function AppLayout() {
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);
  const [tema, setTema] = useState('azul');
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [temaCargado, setTemaCargado] = useState(false);

  // ✅ CARGAR TEMA INMEDIATAMENTE (sin flash)
  useEffect(() => {
    const storedTema = localStorage.getItem('app_tema') || 'azul';
    const storedDark = localStorage.getItem('app_darkMode') === 'true';
    
    setTema(storedTema);
    setDarkMode(storedDark);
    
    const temaClass = TEMAS[storedTema]?.class || '';
    document.documentElement.className = '';
    if (storedDark) {
      document.documentElement.classList.add('dark');
    }
    if (temaClass) {
      document.documentElement.classList.add(temaClass);
    }
    setTemaCargado(true);

    const handleStorageChange = () => {
      const newTema = localStorage.getItem('app_tema') || 'azul';
      const newDark = localStorage.getItem('app_darkMode') === 'true';
      setTema(newTema);
      setDarkMode(newDark);
      
      const newTemaClass = TEMAS[newTema]?.class || '';
      document.documentElement.className = '';
      if (newDark) {
        document.documentElement.classList.add('dark');
      }
      if (newTemaClass) {
        document.documentElement.classList.add(newTemaClass);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const cambiarTema = (nuevoTema) => {
    setTema(nuevoTema);
    localStorage.setItem('app_tema', nuevoTema);
    const temaClass = TEMAS[nuevoTema]?.class || '';
    document.documentElement.className = '';
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
    if (temaClass) {
      document.documentElement.classList.add(temaClass);
    }
    setSelectorAbierto(false);
  };

  const toggleDarkMode = () => {
    const nuevoModo = !darkMode;
    setDarkMode(nuevoModo);
    localStorage.setItem('app_darkMode', String(nuevoModo));
    const temaClass = TEMAS[tema]?.class || '';
    document.documentElement.className = '';
    if (nuevoModo) {
      document.documentElement.classList.add('dark');
    }
    if (temaClass) {
      document.documentElement.classList.add(temaClass);
    }
  };

  if (!temaCargado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const temaActual = TEMAS[tema] || TEMAS.azul;
  const temaClass = temaActual.class;
  const modoClass = darkMode ? 'dark' : '';

  return (
    <div className={cn(
      'min-h-screen transition-all duration-500',
      modoClass,
      temaClass
    )}>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
        
        {/* HEADER */}
        <header className={cn(
          'sticky top-0 z-50 px-4 py-3 flex items-center justify-between border-b transition-all duration-500 backdrop-blur-md',
          darkMode 
            ? 'bg-background/90 border-border' 
            : 'bg-background/80 border-border/50 shadow-sm'
        )}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl flex items-center justify-center transition-all bg-primary/20 border border-primary/30 text-primary">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-foreground">Uwawa</span>
              <span className="font-medium text-sm ml-1 text-muted-foreground">Organizer</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* ✅ MODO OSCURO - MÁS GRANDE Y CLICKEABLE */}
            <button
              onClick={toggleDarkMode}
              className="flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95 bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30"
              style={{ 
                touchAction: 'manipulation',
                minWidth: '44px',
                minHeight: '44px'
              }}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* ✅ SELECTOR DE COLORES - MÁS GRANDE Y CLICKEABLE */}
            <div className="relative">
              <button
                onClick={() => setSelectorAbierto(!selectorAbierto)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95 bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30"
                style={{ 
                  touchAction: 'manipulation',
                  minWidth: '44px',
                  minHeight: '44px'
                }}
              >
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">Tema</span>
              </button>

              {selectorAbierto && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setSelectorAbierto(false)} />
                  <div className="absolute right-0 top-12 z-50 p-2 rounded-2xl shadow-lg border min-w-[160px] bg-card border-border">
                    <div className="flex flex-col gap-1">
                      {Object.entries(TEMAS).map(([key, value]) => (
                        <button
                          key={key}
                          onClick={() => cambiarTema(key)}
                          className={cn(
                            'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full',
                            tema === key 
                              ? 'bg-primary/20 text-primary' 
                              : 'text-foreground hover:bg-primary/10'
                          )}
                          style={{ 
                            touchAction: 'manipulation',
                            minHeight: '44px'
                          }}
                        >
                          <div className={cn(
                            'w-4 h-4 rounded-full border-2',
                            key === 'azul' && 'border-blue-500 bg-blue-500',
                            key === 'morado' && 'border-purple-500 bg-purple-500',
                            key === 'rosa' && 'border-pink-500 bg-pink-500',
                            key === 'verde' && 'border-emerald-500 bg-emerald-500',
                          )} />
                          <span className="capitalize">{value.label}</span>
                          {tema === key && (
                            <span className="ml-auto text-primary">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* ✅ NUEVA TAREA - MÁS GRANDE Y CLICKEABLE */}
            <Link
              to="/nueva-tarea"
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95 bg-primary text-primary-foreground hover:bg-primary/80 shadow-sm shadow-primary/20"
              style={{ 
                touchAction: 'manipulation',
                minWidth: '44px',
                minHeight: '44px'
              }}
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Nueva</span>
            </Link>
          </div>
        </header>

        {/* CONTENIDO */}
        <main className="flex-1 overflow-auto pb-24">
          <Outlet />
        </main>

        {/* ✅ NAVEGACIÓN INFERIOR - MÁS GRANDE Y CLICKEABLE */}
        <nav className={cn(
          'fixed bottom-4 left-4 right-4 z-50 rounded-2xl border-2 px-2 py-2 flex items-center justify-around mx-auto max-w-lg backdrop-blur-xl shadow-xl transition-all duration-500',
          darkMode 
            ? 'bg-card/90 border-border shadow-black/50' 
            : 'bg-card/90 border-border/50 shadow-slate-200/50'
        )}>
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to || 
              (to !== '/' && location.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-300',
                  active
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
                )}
                style={{ 
                  touchAction: 'manipulation',
                  minWidth: '60px',
                  minHeight: '60px'
                }}
              >
                <Icon className={cn(
                  'w-6 h-6 transition-all',
                  active ? 'scale-110' : ''
                )} />
                <span className={cn(
                  'text-[10px] font-medium transition-all',
                  active ? 'scale-105' : ''
                )}>
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}