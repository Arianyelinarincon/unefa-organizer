import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutGrid, CalendarDays, BookOpen, PlusCircle, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', icon: LayoutGrid, label: 'Dashboard' },
  { to: '/horario', icon: CalendarDays, label: 'Horario' },
  { to: '/tareas', icon: GraduationCap, label: 'Tareas' },
  { to: '/apuntes', icon: BookOpen, label: 'Apuntes' },
];

export default function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-mesh flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-primary" />
          </div>
          <div>
            <span className="font-display font-bold text-sm text-foreground">UNEFA</span>
            <span className="font-display text-sm text-muted-foreground ml-1">Académico</span>
          </div>
        </div>
        <Link
          to="/nueva-tarea"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/30 transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Nueva
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Nav */}
      <nav className="glass fixed bottom-0 left-0 right-0 z-50 px-2 py-2 flex items-center justify-around safe-area-bottom">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || 
            (to !== '/' && location.pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                active
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}