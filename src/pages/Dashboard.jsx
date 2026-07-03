import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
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
  addMonths,
  subMonths,
  isSameMonth,
  addWeeks,
  subWeeks
} from 'date-fns';
import { es } from 'date-fns/locale';
import { calcularPrioridad, getPrioridadConfig, ordenarPorPrioridad } from '@/lib/sistemaExperto';
import { 
  GraduationCap, 
  CheckCircle2, 
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Calendar,
  ListTodo,
  Flame,
  Sparkles,
  TrendingUp,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getDatosPerfilActivo } from '@/lib/perfiles';
import { solicitarPermisos, programarRecordatoriosCriticos } from '@/lib/notificaciones';
import { ensureArray, safeFilter } from '@/lib/arrayUtils';

const TIPO_ICONS = {
  examen: '📝', 
  trabajo: '📋', 
  practica: '🔬',
  exposicion: '🎤', 
  proyecto: '🏗️', 
  quiz: '❓', 
  tarea: '✏️',
  entrenamiento: '💪',
  personal: '🧘',
  otro: '📌',
};

const TIPO_LABELS = {
  examen: 'Examen', 
  trabajo: 'Trabajo', 
  practica: 'Práctica',
  exposicion: 'Exposición', 
  proyecto: 'Proyecto', 
  quiz: 'Quiz', 
  tarea: 'Tarea',
  entrenamiento: 'Entrenamiento',
  personal: 'Personal',
  otro: 'Otro',
};

export default function Dashboard() {
  const navigate = useNavigate();
  
  console.log('🚀 Dashboard cargando...');
  
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [fechaActual, setFechaActual] = useState(new Date());
  const [expandido, setExpandido] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);
  const [mostrarLista, setMostrarLista] = useState(false);
  const [errorCapturado, setErrorCapturado] = useState(null);
  
  // ✅ OBTENER PERFIL
  let perfil = null;
  try {
    perfil = getDatosPerfilActivo();
    console.log('✅ Perfil cargado:', perfil);
  } catch (error) {
    console.error('❌ Error cargando perfil:', error);
  }

  // ✅ CAPTURAR ERRORES
  useEffect(() => {
    const handleError = (event) => {
      console.error('🔴 ERROR GLOBAL CAPTURADO:', event.error || event.message);
      setErrorCapturado(event.error || event.message);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // ✅ SI HAY ERROR, MOSTRARLO
  if (errorCapturado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
        <div className="max-w-md w-full p-6 bg-white border border-red-300 rounded-xl shadow-lg">
          <p className="font-bold text-lg text-red-700">❌ Error en Dashboard</p>
          <p className="text-sm text-red-600 mt-2">{String(errorCapturado)}</p>
          <button 
            onClick={() => navigate('/login')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold w-full"
          >
            🔙 Volver al Login
          </button>
        </div>
      </div>
    );
  }

  // ===== USEEFFECT PRINCIPAL =====
  useEffect(() => {
    console.log('🔄 useEffect principal ejecutándose');
    cargarTareas();
    solicitarPermisos();
  }, []);

  // ===== PROGRAMAR RECORDATORIOS =====
  useEffect(() => {
    console.log('🔄 useEffect recordatorios, tareas:', tareas);
    if (Array.isArray(tareas) && tareas.length > 0) {
      programarRecordatoriosCriticos(tareas);
    } else {
      console.log('⚠️ tareas no es un array válido, omitiendo recordatorios');
    }
  }, [tareas]);

  const cargarTareas = async () => {
    console.log('🔄 Cargando tareas...');
    setCargando(true);
    try {
      const data = await base44.entities.Tarea.list('-created_date', 100);
      console.log('✅ Tareas cargadas (raw):', data);
      // ✅ USAR ensureArray
      const tareasArray = ensureArray(data, []);
      console.log('✅ Tareas como array:', tareasArray);
      setTareas(tareasArray);
    } catch (error) {
      console.error('❌ Error cargando tareas:', error);
      setTareas([]);
    }
    setCargando(false);
  };

  const navegarIzquierda = () => {
    if (expandido) {
      setFechaActual(prev => subMonths(prev, 1));
    } else {
      setFechaActual(prev => subWeeks(prev, 1));
    }
    setMostrarLista(false);
    setDiaSeleccionado(null);
  };

  const navegarDerecha = () => {
    if (expandido) {
      setFechaActual(prev => addMonths(prev, 1));
    } else {
      setFechaActual(prev => addWeeks(prev, 1));
    }
    setMostrarLista(false);
    setDiaSeleccionado(null);
  };

  const irAHoy = () => {
    setFechaActual(new Date());
    setExpandido(false);
    setMostrarLista(false);
    setDiaSeleccionado(null);
  };

  const inicioMes = startOfMonth(fechaActual);
  const finMes = endOfMonth(fechaActual);
  const diasMes = eachDayOfInterval({ start: inicioMes, end: finMes });
  
  const semanasDelMes = [];
  let semanaActualTemp = [];
  
  const primerDiaSemana = getDay(inicioMes);
  const diasParaCompletar = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1;
  
  for (let i = diasParaCompletar; i > 0; i--) {
    const diaAnterior = new Date(inicioMes);
    diaAnterior.setDate(diaAnterior.getDate() - i);
    semanaActualTemp.push(diaAnterior);
  }
  
  diasMes.forEach(dia => {
    semanaActualTemp.push(dia);
    if (semanaActualTemp.length === 7) {
      semanasDelMes.push([...semanaActualTemp]);
      semanaActualTemp = [];
    }
  });
  
  if (semanaActualTemp.length > 0) {
    const diasFaltantes = 7 - semanaActualTemp.length;
    const ultimoDia = new Date(finMes);
    for (let i = 1; i <= diasFaltantes; i++) {
      const diaSiguiente = new Date(ultimoDia);
      diaSiguiente.setDate(diaSiguiente.getDate() + i);
      semanaActualTemp.push(diaSiguiente);
    }
    semanasDelMes.push([...semanaActualTemp]);
  }

  const semanaActualIndex = semanasDelMes.findIndex(semana => 
    semana.some(dia => isSameDay(dia, fechaActual))
  );

  // ✅ USAR safeFilter PARA TODOS LOS FILTROS
  const tareasArray = ensureArray(tareas, []);
  
  const pendientes = safeFilter(tareasArray, t => t && !t.completada);
  const completadas = safeFilter(tareasArray, t => t && t.completada);
  const criticas = safeFilter(pendientes, t => t && calcularPrioridad(t).prioridad === 'rojo');
  const topTareas = Array.isArray(pendientes) && pendientes.length > 0 
    ? ordenarPorPrioridad(pendientes).slice(0, 5) 
    : [];

  const totalTareas = pendientes.length + completadas.length;
  const progreso = totalTareas > 0 ? Math.round((completadas.length / totalTareas) * 100) : 0;

  const getTareasDelDia = (fecha) => {
    return safeFilter(pendientes, t => 
      t && t.fecha_entrega && isSameDay(parseISO(t.fecha_entrega), fecha)
    );
  };

  const nombre = perfil?.nombre?.split(' ')[0] || 'Estudiante';

  const handleDiaClick = (fecha) => {
    const tareasDelDia = getTareasDelDia(fecha);
    if (tareasDelDia.length > 0) {
      setDiaSeleccionado(fecha);
      setMostrarLista(true);
    }
  };

  const cerrarLista = () => {
    setMostrarLista(false);
    setDiaSeleccionado(null);
  };

  // ============================================================
  // DIACELDA
  // ============================================================
  const DiaCelda = ({ fecha }) => {
    const tareasDelDia = getTareasDelDia(fecha);
    const esHoy = isToday(fecha);
    const esMesActual = isSameMonth(fecha, fechaActual);
    
    const tareasArray = ensureArray(tareasDelDia, []);
    const tareasOrdenadas = tareasArray.sort((a, b) => {
      const pA = calcularPrioridad(a);
      const pB = calcularPrioridad(b);
      return pB.puntuacion - pA.puntuacion;
    });

    const prioridades = tareasOrdenadas.map(t => calcularPrioridad(t).prioridad);
    const tieneTareas = tareasOrdenadas.length > 0;
    
    let estiloCasilla = 'bg-card border-border hover:bg-card/80';
    let textoColor = 'text-foreground/70';
    let colorFondoActividad = 'bg-primary/10';
    let bordePrioridad = '';
    let sombraPrioridad = '';
    
    if (prioridades.includes('rojo')) {
      estiloCasilla = 'bg-red-500/20 border-red-500/50 hover:bg-red-500/30';
      textoColor = 'text-red-600 dark:text-red-400';
      colorFondoActividad = 'bg-red-500/40';
      bordePrioridad = 'border-red-500/60';
      sombraPrioridad = 'shadow-red-500/40';
    } else if (prioridades.includes('naranja')) {
      estiloCasilla = 'bg-orange-500/20 border-orange-500/50 hover:bg-orange-500/30';
      textoColor = 'text-orange-600 dark:text-orange-400';
      colorFondoActividad = 'bg-orange-500/40';
      bordePrioridad = 'border-orange-500/60';
      sombraPrioridad = 'shadow-orange-500/40';
    } else if (prioridades.includes('verde')) {
      estiloCasilla = 'bg-emerald-500/20 border-emerald-500/50 hover:bg-emerald-500/30';
      textoColor = 'text-emerald-600 dark:text-emerald-400';
      colorFondoActividad = 'bg-emerald-500/40';
      bordePrioridad = 'border-emerald-500/60';
      sombraPrioridad = 'shadow-emerald-500/40';
    }

    if (!esMesActual) {
      estiloCasilla = 'bg-muted/30 border-border/30 opacity-40';
    }

    const actividadPrincipal = tareasOrdenadas.length > 0 ? tareasOrdenadas[0] : null;
    const tipoIcon = actividadPrincipal ? TIPO_ICONS[actividadPrincipal.tipo] || '📄' : null;
    const tipoLabel = actividadPrincipal ? TIPO_LABELS[actividadPrincipal.tipo] || actividadPrincipal.tipo : null;

    const alturaCelda = 'h-[90px] min-h-[95px]';

    const puntosPrioridad = prioridades.slice(0, 3);

    return (
      <div 
        onClick={() => handleDiaClick(fecha)}
        className={cn(
          'rounded-2xl border-2 flex flex-col items-center p-1.5 transition-all duration-300 ease-in-out cursor-pointer relative overflow-visible',
          alturaCelda,
          estiloCasilla,
          bordePrioridad,
          sombraPrioridad,
          esHoy && 'border-4 border-primary/70 shadow-lg shadow-primary/30',
          tieneTareas && 'hover:shadow-lg hover:scale-[1.02]'
        )}
      >
        <span className={cn(
          'text-[11px] font-bold uppercase',
          esHoy ? 'text-primary' : 'text-muted-foreground'
        )}>
          {format(fecha, 'EEE', { locale: es }).substring(0, 3)}
        </span>

        <span className={cn(
          'font-black rounded-full flex items-center justify-center shrink-0 text-lg w-9 h-9',
          esHoy ? 'bg-primary text-primary-foreground' : 'text-foreground'
        )}>
          {format(fecha, 'd')}
        </span>

        <div className="flex-1 flex flex-col items-center justify-end w-full pb-0.5">
          {actividadPrincipal && (
            <div className={cn(
              'flex items-center justify-center gap-1 px-1 py-0.5 rounded-lg w-full mb-0.5',
              colorFondoActividad
            )}>
              <span className="text-[10px] leading-none">{tipoIcon}</span>
              <span className={cn(
                'font-semibold truncate text-[9px] leading-none',
                textoColor
              )}>
                {tipoLabel}
              </span>
            </div>
          )}

          {tareasOrdenadas.length === 0 && (
            <span className="text-[10px] text-muted-foreground/30">·</span>
          )}

          {tareasOrdenadas.length > 0 && (
            <div className="flex gap-1 justify-center">
              {puntosPrioridad.map((prioridad, idx) => {
                const color = prioridad === 'rojo' ? '#ef4444' :
                             prioridad === 'naranja' ? '#f97316' :
                             '#10b981';
                const shadow = prioridad === 'rojo' ? 'rgba(239,68,68,0.5)' :
                              prioridad === 'naranja' ? 'rgba(249,115,22,0.5)' :
                              'rgba(16,185,129,0.5)';
                return (
                  <div 
                    key={idx} 
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: color,
                      boxShadow: `0 0 6px ${shadow}`
                    }}
                  />
                );
              })}
              {tareasOrdenadas.length > 3 && (
                <span className="text-[8px] font-bold text-muted-foreground">
                  +{tareasOrdenadas.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const labelNavegacion = expandido 
    ? format(fechaActual, "MMMM yyyy", { locale: es })
    : `Semana ${format(startOfWeek(fechaActual, { weekStartsOn: 1 }), "d MMM", { locale: es })} - ${format(addDays(startOfWeek(fechaActual, { weekStartsOn: 1 }), 6), "d MMM", { locale: es })}`;

  const ListaTareasDia = () => {
    if (!mostrarLista || !diaSeleccionado) return null;
    
    const tareasDelDia = getTareasDelDia(diaSeleccionado);
    if (!Array.isArray(tareasDelDia) || tareasDelDia.length === 0) return null;
    
    const tareasOrdenadas = tareasDelDia.sort((a, b) => {
      const pA = calcularPrioridad(a);
      const pB = calcularPrioridad(b);
      return pB.puntuacion - pA.puntuacion;
    });

    const prioridadesDia = tareasOrdenadas.map(t => calcularPrioridad(t).prioridad);
    let colorHeader = 'border-primary';
    let bgHeader = 'bg-primary/5';
    if (prioridadesDia.includes('rojo')) {
      colorHeader = 'border-red-500';
      bgHeader = 'bg-red-500/10';
    } else if (prioridadesDia.includes('naranja')) {
      colorHeader = 'border-orange-500';
      bgHeader = 'bg-orange-500/10';
    } else if (prioridadesDia.includes('verde')) {
      colorHeader = 'border-emerald-500';
      bgHeader = 'bg-emerald-500/10';
    }

    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
        <div className={cn(
          'bg-card w-full max-w-lg rounded-t-3xl border-t-4 shadow-2xl max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300',
          colorHeader
        )}>
          <div className={cn('flex items-center justify-between p-5 border-b border-border', bgHeader)}>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                📅 {format(diaSeleccionado, "EEEE, d 'de' MMMM", { locale: es })}
              </h2>
              <p className="text-sm text-muted-foreground">
                {tareasOrdenadas.length} actividad{tareasOrdenadas.length !== 1 ? 'es' : ''}
              </p>
            </div>
            <button
              onClick={cerrarLista}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto p-4 space-y-3 max-h-[60vh] scroll-suave">
            {tareasOrdenadas.map(tarea => {
              const resultado = calcularPrioridad(tarea);
              const config = getPrioridadConfig(resultado.prioridad);
              const IconComponent = TIPO_ICONS[tarea.tipo] || '📄';
              
              return (
                <Link
                  key={tarea.id}
                  to={`/tarea/${tarea.id}`}
                  onClick={cerrarLista}
                  className={cn(
                    'block rounded-2xl border-2 p-4 transition-all hover:scale-[1.01] hover:shadow-lg bg-card',
                    config.card
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{IconComponent}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-foreground truncate">
                          {tarea.titulo}
                        </p>
                        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', config.badge)}>
                          {config.label}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{tarea.materia}</p>
                    </div>
                    <div className={cn('text-xs font-bold px-2 py-1 rounded-full', config.badge)}>
                      {resultado.puntuacion} pts
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-border">
            <button
              onClick={cerrarLista}
              className="w-full py-3 rounded-xl bg-muted/50 text-muted-foreground font-medium hover:bg-muted transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  try {
    console.log('✅ Dashboard renderizando...');
    
    return (
      <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
        <div className="px-5 py-6 space-y-6 max-w-lg mx-auto pb-28">
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[22px] font-bold tracking-tight text-foreground">
                Hola, {nombre} 👋
              </h1>
              <p className="text-[13px] font-medium mt-0.5 capitalize text-muted-foreground">
                {format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full border flex items-center justify-center shadow-sm bg-primary/10 border-primary/20 text-primary">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Progreso semanal
              </span>
              <span className="text-sm font-bold text-foreground">
                {progreso}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-muted/50 overflow-hidden shadow-inner">
              <div 
                className="h-full rounded-full transition-all duration-700 ease-out bg-primary"
                style={{ width: `${progreso}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{completadas.length} completadas</span>
              <span>{pendientes.length} pendientes</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Pendientes', value: pendientes.length, icon: ListTodo, color: 'text-blue-500 bg-blue-50/50 border-blue-100/50 dark:bg-blue-950/30 dark:border-blue-800/30' },
              { label: 'Críticas', value: criticas.length, icon: Flame, color: 'text-red-500 bg-red-50/50 border-red-100/50 dark:bg-red-950/30 dark:border-red-800/30' },
              { label: 'Completadas', value: completadas.length, icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-50/50 border-emerald-100/50 dark:bg-emerald-950/30 dark:border-emerald-800/30' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className={cn(
                'rounded-[24px] border p-4 flex flex-col items-center justify-center gap-1 transition-colors',
                'bg-card border-border',
                color
              )}>
                <div className={cn('p-1.5 rounded-full border', color)}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[22px] font-black text-foreground leading-none mt-1">{value}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">{label}</span>
              </div>
            ))}
          </div>

          <div className="rounded-[28px] border p-5 transition-colors bg-card border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-[13px] font-bold tracking-tight capitalize text-foreground">
                  {labelNavegacion}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={navegarIzquierda}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors active:scale-95 border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={irAHoy}
                  className="px-3 h-8 rounded-full border text-[11px] font-bold transition-colors active:scale-95 border-primary/20 bg-primary/10 text-primary hover:bg-primary/20"
                >
                  Hoy
                </button>
                <button
                  onClick={navegarDerecha}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors active:scale-95 border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setExpandido(!expandido)}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors active:scale-95 border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/30"
                >
                  {expandido ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5 overflow-hidden transition-all duration-300 ease-in-out">
              {cargando ? (
                <div className="grid grid-cols-7 gap-2">
                  {Array(7).fill(0).map((_, i) => (
                    <div key={i} className="h-[110px] rounded-2xl animate-pulse bg-muted/50" />
                  ))}
                </div>
              ) : (
                semanasDelMes.map((semana, semanaIndex) => {
                  const esSemanaActual = semanaIndex === semanaActualIndex;
                  const mostrarFilaCompleta = expandido || esSemanaActual;
                  
                  return (
                    <div 
                      key={semanaIndex} 
                      className={cn(
                        'grid transition-all duration-300 ease-in-out',
                        mostrarFilaCompleta ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                      )}
                      style={{
                        transitionDuration: semanaIndex === 0 ? '400ms' : '300ms',
                        transitionDelay: semanaIndex === 0 ? '0ms' : '50ms'
                      }}
                    >
                      <div className="overflow-hidden grid grid-cols-7 gap-1.5">
                        {semana.map((fecha, diaIndex) => (
                          <DiaCelda key={diaIndex} fecha={fecha} />
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-center gap-5 mt-5 pt-4 border-t border-border">
              {[
                { color: '#ef4444', label: 'Crítica' },
                { color: '#f97316', label: 'Moderada' },
                { color: '#10b981', label: 'Controlada' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div 
                    className="w-2.5 h-2.5 rounded-full shadow-lg" 
                    style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}40` }} 
                  />
                  <span className="text-[11px] font-medium text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <Sparkles className="w-3.5 h-3.5 inline mr-1 text-primary" />
                Tareas prioritarias
              </h2>
              <Link to="/tareas" className="text-[12px] font-semibold transition-colors text-primary hover:text-primary/80">
                Ver todas →
              </Link>
            </div>

            {cargando ? (
              <div className="space-y-2">
                {[1, 2].map(i => (
                  <div key={i} className="rounded-[20px] border h-20 animate-pulse bg-card border-border" />
                ))}
              </div>
            ) : topTareas.length === 0 ? (
              <div className="rounded-[24px] border p-8 text-center bg-card border-border">
                <div className="text-3xl mb-3">🎉</div>
                <p className="text-[15px] font-bold text-foreground">¡Todo al día!</p>
                <p className="text-[13px] text-muted-foreground mt-1">No tienes tareas pendientes.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {topTareas.map(tarea => {
                  const resultado = calcularPrioridad(tarea);
                  const config = getPrioridadConfig(resultado.prioridad);
                  return (
                    <Link key={tarea.id} to={`/tarea/${tarea.id}`}>
                      <div className={cn(
                        'rounded-[20px] border p-4 flex items-center gap-3.5 transition-colors hover:bg-card/80',
                        'bg-card border-border'
                      )}>
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-md" style={{ backgroundColor: config.hex || '#10b981' }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-bold truncate leading-tight text-foreground">
                            {tarea.titulo}
                          </p>
                          <p className="text-[12px] font-medium truncate mt-1 capitalize text-muted-foreground">
                            {tarea.materia || 'General'}
                          </p>
                        </div>
                        <div className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-muted text-foreground">
                          {resultado.puntuacion} pts
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            to="/nueva-tarea"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2.5rem)] max-w-md flex items-center justify-center gap-2 py-4 rounded-[20px] font-bold text-[14px] active:scale-95 transition-all z-50 bg-primary text-primary-foreground hover:bg-primary/80 shadow-md shadow-primary/20"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            Nueva Tarea
          </Link>
        </div>

        <ListaTareasDia />
      </div>
    );
  } catch (error) {
    console.error('❌ ERROR EN DASHBOARD:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
        <div className="max-w-md w-full p-6 bg-red-100 border border-red-300 rounded-xl text-red-700">
          <p className="font-bold text-lg">❌ Error en Dashboard</p>
          <p className="text-sm mt-2">{error.message}</p>
          <pre className="text-xs mt-2 p-2 bg-red-50 rounded overflow-auto max-h-40">
            {error.stack}
          </pre>
          <button 
            onClick={() => navigate('/login')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold w-full"
          >
            🔙 Volver al Login
          </button>
        </div>
      </div>
    );
  }
}