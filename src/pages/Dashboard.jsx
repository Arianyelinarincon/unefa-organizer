import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { calcularPrioridad, getPrioridadConfig, ordenarPorPrioridad } from '@/lib/sistemaExperto';
import TarjetaTarea from '@/components/tareas/TarjetaTarea';
import { GraduationCap, TrendingUp, AlertTriangle, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPerfil } from '@/lib/userProfile';

export default function Dashboard() {
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const perfil = getPerfil();

  useEffect(() => {
    cargarTareas();
  }, []);

  const cargarTareas = async () => {
    setCargando(true);
    const data = await base44.entities.Tarea.list('-created_date', 100);
    setTareas(data);
    setCargando(false);
  };

  const handleToggleCompletada = async (tarea) => {
    await base44.entities.Tarea.update(tarea.id, { completada: !tarea.completada });
    cargarTareas();
  };

  const pendientes = tareas.filter(t => !t.completada);
  const completadas = tareas.filter(t => t.completada);
  const criticas = pendientes.filter(t => calcularPrioridad(t).prioridad === 'rojo');
  const moderadas = pendientes.filter(t => calcularPrioridad(t).prioridad === 'naranja');

  const topTareas = ordenarPorPrioridad(pendientes).slice(0, 5);

  const stats = [
    {
      label: 'Pendientes',
      value: pendientes.length,
      icon: Clock,
      cls: 'text-primary bg-primary/10 border-primary/20'
    },
    {
      label: 'Críticas',
      value: criticas.length,
      icon: AlertTriangle,
      cls: 'text-red-400 bg-red-500/10 border-red-500/20'
    },
    {
      label: 'Moderadas',
      value: moderadas.length,
      icon: TrendingUp,
      cls: 'text-orange-400 bg-orange-500/10 border-orange-500/20'
    },
    {
      label: 'Completadas',
      value: completadas.length,
      icon: CheckCircle2,
      cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    },
  ];

  return (
    <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
      {/* Hero */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-display font-bold text-foreground">
            {perfil?.nombre ? `Hola, ${perfil.nombre.split(' ')[0]} 👋` : 'Dashboard'}
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {stats.map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className={cn('rounded-xl border p-3 flex flex-col items-center gap-1', cls)}>
            <Icon className="w-4 h-4" />
            <span className="text-lg font-bold leading-none">{value}</span>
            <span className="text-[10px] leading-none opacity-80 text-center">{label}</span>
          </div>
        ))}
      </div>

      {/* Alerta si hay críticas */}
      {criticas.length > 0 && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-red-400">
              {criticas.length} tarea{criticas.length > 1 ? 's' : ''} crítica{criticas.length > 1 ? 's' : ''}
            </p>
            <p className="text-xs text-muted-foreground">Requieren atención inmediata</p>
          </div>
        </div>
      )}

      {/* Tareas prioritarias */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Tareas Prioritarias</h2>
          <Link to="/tareas" className="text-xs text-primary flex items-center gap-0.5 hover:gap-1 transition-all">
            Ver todas <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {cargando ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="rounded-xl bg-card border border-border h-20 animate-pulse" />
            ))}
          </div>
        ) : topTareas.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">Todo al día</p>
            <p className="text-xs text-muted-foreground mt-1">No tienes tareas pendientes</p>
            <Link to="/nueva-tarea" className="mt-3 inline-block text-xs text-primary hover:underline">
              Agregar tarea →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {topTareas.map(tarea => (
              <TarjetaTarea
                key={tarea.id}
                tarea={tarea}
                onToggleCompletada={handleToggleCompletada}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}