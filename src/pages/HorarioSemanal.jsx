import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  addDays, 
  startOfWeek, 
  format, 
  parseISO, 
  isSameDay, 
  isToday,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameMonth
} from 'date-fns';
import { es } from 'date-fns/locale';
import { calcularPrioridad, getPrioridadConfig } from '@/lib/sistemaExperto';
import { 
  ChevronLeft, 
  ChevronRight, 
  CalendarDays, 
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TIPO_ICONS = {
  examen: '📝', trabajo: '📋', practica: '🔬',
  exposicion: '🎤', proyecto: '🏗️', quiz: '❓', tarea: '✏️',
};

export default function HorarioSemanal() {
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [semanaOffset, setSemanaOffset] = useState(0);
  const [expandido, setExpandido] = useState(false);

  useEffect(() => {
    cargarTareas();
  }, []);

  const cargarTareas = async () => {
    setCargando(true);
    const data = await base44.entities.Tarea.list('-fecha_entrega', 200);
    setTareas(data);
    setCargando(false);
  };

  const inicioSemana = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), semanaOffset * 7);
  const diasSemana = Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i));
  
  // Datos del mes para la vista expandida
  const mesActual = inicioSemana;
  const inicioMes = startOfMonth(mesActual);
  const finMes = endOfMonth(mesActual);
  const diasMes = eachDayOfInterval({ start: inicioMes, end: finMes });
  const primerDiaSemana = getDay(inicioMes);
  const diasPrevios = Array.from({ length: primerDiaSemana === 0 ? 6 : primerDiaSemana - 1 }, (_, i) => i);

  const tareasVisibles = tareas.filter(t => !t.completada);

  const semanaLabel = semanaOffset === 0
    ? 'Esta semana'
    : semanaOffset === 1
    ? 'Próxima semana'
    : semanaOffset === -1
    ? 'Semana pasada'
    : format(inicioSemana, "'Semana del' d MMM", { locale: es });

  // Función para obtener tareas de un día específico
  const getTareasDelDia = (fecha) => {
    return tareasVisibles.filter(t => 
      t.fecha_entrega && isSameDay(parseISO(t.fecha_entrega), fecha)
    );
  };

  // Función para obtener color del día
  const getDiaColor = (fecha) => {
    const tareasDelDia = getTareasDelDia(fecha);
    if (tareasDelDia.length === 0) return null;
    const prioridades = tareasDelDia.map(t => calcularPrioridad(t).prioridad);
    if (prioridades.includes('rojo')) return 'bg-red-400';
    if (prioridades.includes('naranja')) return 'bg-orange-400';
    return 'bg-emerald-400';
  };

  // Componente de día para vista semanal
  const DiaCelda = ({ fecha }) => {
    const tareasDelDia = getTareasDelDia(fecha);
    const esHoy = isToday(fecha);
    const tareasOrdenadas = tareasDelDia.sort((a, b) => {
      const pA = calcularPrioridad(a);
      const pB = calcularPrioridad(b);
      return pB.puntuacion - pA.puntuacion;
    });
    const maxVisible = 2;
    const extras = tareasOrdenadas.length - maxVisible;

    return (
      <div className={cn(
        'min-h-[110px] rounded-xl border-2 p-2 flex flex-col gap-1 transition-all hover:shadow-md',
        esHoy
          ? 'border-primary/60 bg-primary/10 shadow-lg shadow-primary/10'
          : 'border-border bg-card/50 hover:border-primary/30'
      )}>
        <div className="flex items-center justify-between">
          <span className={cn(
            'text-[10px] font-bold uppercase',
            esHoy ? 'text-primary' : 'text-muted-foreground'
          )}>
            {format(fecha, 'EEE', { locale: es })}
          </span>
          <span className={cn(
            'text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2',
            esHoy ? 'bg-primary text-primary-foreground border-primary' : 'text-muted-foreground border-border'
          )}>
            {format(fecha, 'd')}
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-1">
          {tareasOrdenadas.slice(0, maxVisible).map(tarea => {
            const resultado = calcularPrioridad(tarea);
            const config = getPrioridadConfig(resultado.prioridad);
            return (
              <Link key={tarea.id} to={`/tarea/${tarea.id}`}>
                <div className={cn(
                  'rounded-lg px-1.5 py-1 border text-left transition-all hover:opacity-90 active:scale-95',
                  config.card
                )}>
                  <div className="flex items-center gap-0.5">
                    <span className="text-[8px]">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
                    <span className="text-[8px] font-medium truncate flex-1">{tarea.titulo}</span>
                  </div>
                </div>
              </Link>
            );
          })}
          {extras > 0 && (
            <span className="text-[8px] text-muted-foreground text-center">+{extras} más</span>
          )}
          {tareasOrdenadas.length === 0 && (
            <span className="text-[8px] text-muted-foreground/30 text-center">—</span>
          )}
        </div>

        {/* Puntos de prioridad */}
        {tareasOrdenadas.length > 0 && (
          <div className="flex gap-0.5 justify-center mt-0.5">
            {tareasOrdenadas.slice(0, 4).map((t, i) => {
              const prioridad = calcularPrioridad(t).prioridad;
              const colores = { rojo: 'bg-red-400', naranja: 'bg-orange-400', verde: 'bg-emerald-400' };
              return <div key={i} className={cn('w-1.5 h-1.5 rounded-full', colores[prioridad] || 'bg-gray-400')} />;
            })}
            {tareasOrdenadas.length > 4 && (
              <span className="text-[6px] text-muted-foreground">+{tareasOrdenadas.length - 4}</span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="px-4 py-4 space-y-4 max-w-lg mx-auto pb-24">
      {/* === HEADER === */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-display font-bold text-foreground">Horario</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSemanaOffset(s => s - 1)}
            className="w-8 h-8 rounded-xl border-2 border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSemanaOffset(0)}
            className="px-3 h-8 rounded-xl border-2 border-border bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
          >
            Hoy
          </button>
          <button
            onClick={() => setSemanaOffset(s => s + 1)}
            className="w-8 h-8 rounded-xl border-2 border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* === SEMANA ACTUAL === */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{semanaLabel}</span>
        <button
          onClick={() => setExpandido(!expandido)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition"
        >
          {expandido ? 'Ver menos' : 'Ver mes completo'}
          {expandido ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* === VISTA SEMANAL === */}
      {cargando ? (
        <div className="grid grid-cols-7 gap-1.5">
          {Array(7).fill(0).map((_, i) => (
            <div key={i} className="h-[110px] rounded-xl bg-card border-2 border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {diasSemana.map((fecha, i) => (
            <DiaCelda key={i} fecha={fecha} />
          ))}
        </div>
      )}

      {/* === VISTA EXPANDIDA (MES COMPLETO) === */}
      {expandido && (
        <div className="rounded-2xl border-2 border-border bg-card p-4 mt-2 slide-up">
          <div className="text-center text-sm font-bold text-foreground mb-3">
            {format(mesActual, "MMMM yyyy", { locale: es })}
          </div>

          {/* Días de la semana */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-bold text-muted-foreground uppercase">
                {d}
              </div>
            ))}
          </div>

          {/* Grid de días */}
          <div className="grid grid-cols-7 gap-1">
            {diasPrevios.map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {diasMes.map((fecha) => {
              const esHoy = isToday(fecha);
              const tareasDelDia = getTareasDelDia(fecha);
              const color = getDiaColor(fecha);
              const enSemanaActual = diasSemana.some(d => isSameDay(d, fecha));

              return (
                <button
                  key={fecha.toISOString()}
                  onClick={() => {
                    // Ir al día seleccionado en la vista semanal
                    const diff = Math.floor((fecha - new Date()) / (1000 * 60 * 60 * 24 * 7));
                    setSemanaOffset(0);
                  }}
                  className={cn(
                    'aspect-square rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 hover:bg-secondary',
                    esHoy && 'border-2 border-primary',
                    !enSemanaActual && 'opacity-40',
                    tareasDelDia.length > 0 && 'cursor-pointer'
                  )}
                >
                  <span className={cn(
                    'text-sm font-medium',
                    esHoy ? 'text-primary' : 'text-foreground'
                  )}>
                    {format(fecha, 'd')}
                  </span>
                  {tareasDelDia.length > 0 && (
                    <div className="flex items-center gap-0.5 mt-0.5">
                      <div className={cn('w-1.5 h-1.5 rounded-full', color)} />
                      <span className="text-[8px] text-muted-foreground">
                        {tareasDelDia.length}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Leyenda */}
          <div className="flex items-center justify-center gap-4 mt-3 pt-2 border-t border-border">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <span className="text-[9px] text-muted-foreground">Crítica</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-orange-400" />
              <span className="text-[9px] text-muted-foreground">Moderada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-[9px] text-muted-foreground">Controlada</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}