import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { addDays, startOfWeek, format, parseISO, isSameDay, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { calcularPrioridad, getPrioridadConfig } from '@/lib/sistemaExperto';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

const TIPO_ICONS = {
  examen: '📝', trabajo: '📋', practica: '🔬',
  exposicion: '🎤', proyecto: '🏗️', quiz: '❓', tarea: '✏️',
};

function DiaCelda({ fecha, tareas, esHoy }) {
  const tareasDelDia = tareas.filter(t =>
    t.fecha_entrega && isSameDay(parseISO(t.fecha_entrega), fecha)
  );

  const tareasOrdenadas = [...tareasDelDia].sort((a, b) => {
    const pA = calcularPrioridad(a);
    const pB = calcularPrioridad(b);
    return pB.puntuacion - pA.puntuacion;
  });

  const maxVisible = 3;
  const extras = tareasOrdenadas.length - maxVisible;

  return (
    <div className={cn(
      'min-h-[120px] rounded-xl border p-2 flex flex-col gap-1.5 transition-all',
      esHoy
        ? 'border-primary/50 bg-primary/5'
        : 'border-border bg-card/50'
    )}>
      {/* Encabezado del día */}
      <div className="flex items-center justify-between">
        <span className={cn(
          'text-[10px] font-semibold uppercase',
          esHoy ? 'text-primary' : 'text-muted-foreground'
        )}>
          {format(fecha, 'EEE', { locale: es })}
        </span>
        <span className={cn(
          'text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center',
          esHoy ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
        )}>
          {format(fecha, 'd')}
        </span>
      </div>

      {/* Tareas del día */}
      <div className="flex flex-col gap-1 flex-1">
        {tareasOrdenadas.slice(0, maxVisible).map(tarea => {
          const resultado = calcularPrioridad(tarea);
          const config = getPrioridadConfig(tarea.completada ? 'verde' : resultado.prioridad);

          return (
            <Link
              key={tarea.id}
              to={`/tarea/${tarea.id}`}
              className={cn(
                'w-full rounded-md px-1.5 py-1 border text-left transition-all hover:opacity-90 active:scale-95',
                config.card
              )}
            >
              <div className="flex items-center gap-1">
                <span className="text-[9px]">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
                <span className={cn('text-[9px] font-medium truncate flex-1', config.text)}>
                  {tarea.titulo}
                </span>
              </div>
              {!tarea.completada && (
                <div className={cn('text-[8px] truncate', 'text-muted-foreground/70')}>
                  {tarea.materia}
                </div>
              )}
            </Link>
          );
        })}

        {extras > 0 && (
          <span className="text-[9px] text-muted-foreground text-center">
            +{extras} más
          </span>
        )}

        {tareasOrdenadas.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <span className="text-[9px] text-muted-foreground/40">—</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HorarioSemanal() {
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [semanaOffset, setSemanaOffset] = useState(0);

  useEffect(() => {
    cargarTareas();
  }, []);

  const cargarTareas = async () => {
    setCargando(true);
    const data = await base44.entities.Tarea.list('-fecha_entrega', 200);
    setTareas(data);
    setCargando(false);
  };

  // Calcular días de la semana actual con offset
  const inicioSemana = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), semanaOffset * 7);
  const diasSemana = Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i));

  const tareasVisibles = tareas.filter(t => !t.completada);

  // Leyenda de prioridades
  const leyenda = [
    { prioridad: 'rojo', label: 'Crítica' },
    { prioridad: 'naranja', label: 'Moderada' },
    { prioridad: 'verde', label: 'Controlada' },
  ];

  const semanaLabel = semanaOffset === 0
    ? 'Esta semana'
    : semanaOffset === 1
    ? 'Próxima semana'
    : semanaOffset === -1
    ? 'Semana pasada'
    : format(inicioSemana, "'Semana del' d MMM", { locale: es });

  return (
    <div className="px-4 py-6 space-y-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-display font-bold">Horario</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSemanaOffset(s => s - 1)}
            className="w-7 h-7 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSemanaOffset(0)}
            className="px-2 h-7 rounded-lg border border-border bg-card text-xs text-muted-foreground hover:text-foreground transition"
          >
            Hoy
          </button>
          <button
            onClick={() => setSemanaOffset(s => s + 1)}
            className="w-7 h-7 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Semana label */}
      <div className="text-sm text-muted-foreground font-medium">
        {semanaLabel} · {format(inicioSemana, 'd MMM', { locale: es })} – {format(diasSemana[6], 'd MMM', { locale: es })}
      </div>

      {/* Leyenda */}
      <div className="flex items-center gap-3">
        {leyenda.map(({ prioridad, label }) => {
          const config = getPrioridadConfig(prioridad);
          return (
            <div key={prioridad} className="flex items-center gap-1.5">
              <div className={cn('w-2 h-2 rounded-full', config.dot)} />
              <span className="text-[11px] text-muted-foreground">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Grid semanal */}
      {cargando ? (
        <div className="grid grid-cols-7 gap-1.5">
          {Array(7).fill(0).map((_, i) => (
            <div key={i} className="h-[120px] rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {diasSemana.map((fecha, i) => (
            <DiaCelda
              key={i}
              fecha={fecha}
              tareas={tareasVisibles}
              esHoy={isToday(fecha)}
            />
          ))}
        </div>
      )}

      {/* Lista de tareas de esta semana */}
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-foreground">Esta semana en detalle</h2>
        {diasSemana.map((fecha) => {
          const tareasDelDia = tareasVisibles.filter(t =>
            t.fecha_entrega && isSameDay(parseISO(t.fecha_entrega), fecha)
          );
          if (tareasDelDia.length === 0) return null;

          return (
            <div key={fecha.toISOString()} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground capitalize">
                  {format(fecha, 'EEEE d', { locale: es })}
                </span>
                {isToday(fecha) && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                    Hoy
                  </span>
                )}
              </div>
              {tareasDelDia
                .sort((a, b) => calcularPrioridad(b).puntuacion - calcularPrioridad(a).puntuacion)
                .map(tarea => {
                  const resultado = calcularPrioridad(tarea);
                  const config = getPrioridadConfig(resultado.prioridad);
                  return (
                    <Link key={tarea.id} to={`/tarea/${tarea.id}`}>
                      <div className={cn(
                        'rounded-lg border px-3 py-2 flex items-center gap-2 transition-all hover:opacity-90',
                        config.card
                      )}>
                        <span className="text-sm">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{tarea.titulo}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{tarea.materia}</p>
                        </div>
                        <span className={cn('text-[10px] font-bold', config.text)}>
                          {resultado.puntuacion}
                        </span>
                      </div>
                    </Link>
                  );
                })}
            </div>
          );
        })}
      </div>
    </div>
  );
}