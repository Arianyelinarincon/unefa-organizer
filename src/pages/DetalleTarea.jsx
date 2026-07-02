import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { calcularPrioridad, getPrioridadConfig, registrarResultadoTarea, getRecomendacion } from '@/lib/sistemaExperto';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ArrowLeft, Edit2, Trash2, CheckCircle2, Circle,
  Clock, BookOpen, Calendar, AlertTriangle, Brain, Image, Video
} from 'lucide-react';
import { cn } from '@/lib/utils';
import TarjetaApunte from '@/components/apuntes/TarjetaApunte';
import FormularioTarea from '@/components/tareas/FormularioTarea';

export default function DetalleTarea() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tarea, setTarea] = useState(null);
  const [apuntes, setApuntes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
    setCargando(true);
    const [tareaData, todosApuntes] = await Promise.all([
      base44.entities.Tarea.filter({ id }),
      base44.entities.Apunte.list('-updated_date', 100),
    ]);

    const tareaObj = Array.isArray(tareaData) ? tareaData[0] : tareaData;
    setTarea(tareaObj);

    if (tareaObj?.materia) {
      const relacionados = todosApuntes.filter(a =>
        a.materia?.toLowerCase().trim() === tareaObj.materia?.toLowerCase().trim()
      );
      setApuntes(relacionados);
    }

    setCargando(false);
  };

  const handleToggle = async () => {
    if (!tarea) return;
    
    const nuevaCompletada = !tarea.completada;
    
    await base44.entities.Tarea.update(tarea.id, { completada: nuevaCompletada });
    
    if (nuevaCompletada) {
      registrarResultadoTarea(tarea.materia, true);
    }
    
    setTarea(prev => ({ ...prev, completada: nuevaCompletada }));
  };

  const handleEliminar = async () => {
    if (!confirm('¿Eliminar esta tarea?')) return;
    await base44.entities.Tarea.delete(tarea.id);
    navigate('/tareas');
  };

  const handleGuardar = async (datos) => {
    setGuardando(true);
    await base44.entities.Tarea.update(tarea.id, datos);
    setEditando(false);
    setGuardando(false);
    cargarDatos();
  };

  if (cargando) {
    return (
      <div className="px-4 py-6 space-y-4 max-w-lg mx-auto">
        <div className="h-8 w-32 rounded bg-card border border-border animate-pulse" />
        <div className="h-40 rounded-xl bg-card border border-border animate-pulse" />
        <div className="h-24 rounded-xl bg-card border border-border animate-pulse" />
      </div>
    );
  }

  if (!tarea) {
    return (
      <div className="px-4 py-12 text-center max-w-lg mx-auto">
        <p className="text-muted-foreground">Actividad no encontrada</p>
        <Link to="/tareas" className="mt-3 text-sm text-primary hover:underline block">
          ← Volver a actividades
        </Link>
      </div>
    );
  }

  const resultado = calcularPrioridad(tarea);
  const config = getPrioridadConfig(tarea.completada ? 'verde' : resultado.prioridad);
  const recomendacion = getRecomendacion(resultado, tarea.materia);

  const TIPO_ICONS = {
    examen: '📝', trabajo: '📋', practica: '🔬',
    exposicion: '🎤', proyecto: '🏗️', quiz: '❓', tarea: '✏️',
    entrenamiento: '💪', personal: '🧘', otro: '📌'
  };

  const tieneImagenes = tarea.imagenes && tarea.imagenes.length > 0;
  const tieneVideos = tarea.videos && tarea.videos.length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-24">
        {/* Nav */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditando(true)}
              className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleEliminar}
              className="w-8 h-8 rounded-lg border border-red-500/30 bg-red-500/5 flex items-center justify-center text-red-400 hover:bg-red-500/10 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {editando ? (
          <div className="space-y-4">
            <h2 className="text-lg font-display font-bold text-foreground">Editar Actividad</h2>
            <FormularioTarea
              tarea={tarea}
              onGuardar={handleGuardar}
              onCancelar={() => setEditando(false)}
              cargando={guardando}
            />
          </div>
        ) : (
          <>
            {/* Tarjeta principal */}
            <div className={cn('rounded-2xl border-2 p-5 space-y-4 bg-card', config.card, config.glow)}>
              <div className="flex items-center justify-between">
                <span className={cn('text-xs font-bold px-3 py-1 rounded-full border', config.badge)}>
                  {config.icon} {config.label} · {resultado.puntuacion} pts
                </span>
                <span className="text-3xl">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
              </div>

              <div>
                <h1 className={cn(
                  'text-2xl font-display font-bold leading-snug text-foreground',
                  tarea.completada ? 'line-through text-muted-foreground' : ''
                )}>
                  {tarea.titulo}
                </h1>
                <p className={cn('text-sm font-bold mt-1', config.text)}>{tarea.materia}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    icon: Clock,
                    label: 'Días',
                    value: resultado.diasRestantes < 0
                      ? 'Vencida'
                      : resultado.diasRestantes === 0
                      ? 'Hoy'
                      : `${resultado.diasRestantes}d`
                  },
                  { 
                    icon: AlertTriangle, 
                    label: 'Dificultad', 
                    value: `${tarea.dificultad || 5}/10` 
                  },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-lg bg-muted/50 p-2.5 text-center">
                    <Icon className={cn('w-3.5 h-3.5 mx-auto mb-1', config.text)} />
                    <p className="text-xs font-bold text-foreground">{value}</p>
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>

              {tarea.fecha_entrega && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {format(parseISO(tarea.fecha_entrega), "EEEE d 'de' MMMM, yyyy", { locale: es })}
                </div>
              )}

              <div className="rounded-xl bg-muted/30 p-3 border border-border">
                <div className="flex items-center gap-2 mb-1">
                  <Brain className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-foreground">🧠 Sistema Experto con Aprendizaje</span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">{recomendacion}</p>
              </div>

              <button
                onClick={handleToggle}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-bold transition-all',
                  tarea.completada
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                    : 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20'
                )}
              >
                {tarea.completada
                  ? <><CheckCircle2 className="w-4 h-4" /> Completada — marcar pendiente</>
                  : <><Circle className="w-4 h-4" /> Marcar como completada</>
                }
              </button>
            </div>

            {/* ===== IMÁGENES DE LA TAREA ===== */}
            {tieneImagenes && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">📸 Imágenes adjuntas ({tarea.imagenes.length})</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {tarea.imagenes.map((img, index) => (
                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                      <img
                        src={img.url}
                        alt={`Imagen ${index + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ===== VIDEOS DE LA TAREA ===== */}
            {tieneVideos && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Video className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">🎬 Videos adjuntos ({tarea.videos.length})</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {tarea.videos.map((video, index) => (
                    <div key={index} className="relative aspect-video rounded-xl overflow-hidden border border-border bg-black/5">
                      <video
                        src={video.url}
                        className="w-full h-full object-cover"
                        controls
                        playsInline
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Descripción */}
            {tarea.descripcion && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">📎 Notas de esta actividad</h3>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 border border-border">
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {tarea.descripcion}
                  </p>
                </div>
              </div>
            )}

            {/* Apuntes relacionados */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">
                    📚 Apuntes de {tarea.materia}
                  </h3>
                </div>
                <Link
                  to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}`}
                  className="text-xs text-primary font-bold hover:underline"
                >
                  + Nuevo
                </Link>
              </div>

              {apuntes.length === 0 ? (
                <div className="rounded-2xl border-2 border-border bg-card p-6 text-center">
                  <BookOpen className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No hay apuntes de {tarea.materia} aún
                  </p>
                  <Link
                    to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}`}
                    className="mt-3 text-sm text-primary font-bold hover:underline inline-block"
                  >
                    ✨ Crear primer apunte
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {apuntes.map(apunte => (
                    <TarjetaApunte key={apunte.id} apunte={apunte} compact />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}