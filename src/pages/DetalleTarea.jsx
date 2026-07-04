import { vibrateSuccess } from '@/lib/vibration';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { calcularPrioridad, getPrioridadConfig, registrarResultadoTarea, getRecomendacion } from '@/lib/sistemaExperto';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ArrowLeft, Edit2, Trash2, CheckCircle2, Circle,
  Clock, BookOpen, Calendar, Image, Video
} from 'lucide-react';
import { cn } from '@/lib/utils';
import TarjetaApunte from '@/components/apuntes/TarjetaApunte';
import FormularioTarea from '@/components/tareas/FormularioTarea';
import { getPerfilActivo, getTareasDelPerfil, guardarTareasEnPerfil, getApuntesDelPerfil } from '@/lib/perfiles';
import ImageLightbox from '@/components/ImageLightbox';

const TIPO_ICONS = {
  examen: '📝', trabajo: '📋', practica: '🔬',
  exposicion: '🎤', proyecto: '🏗️', quiz: '❓', tarea: '✏️',
  entrenamiento: '💪', personal: '🧘', otro: '📌'
};

export default function DetalleTarea() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tarea, setTarea] = useState(null);
  const [apuntes, setApuntes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [perfil, setPerfil] = useState(null);

  // ✅ ESTADOS PARA LIGHTBOX
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    const perfilActivo = getPerfilActivo();
    if (!perfilActivo) {
      navigate('/login', { replace: true });
      return;
    }
    setPerfil(perfilActivo);
    cargarDatos(perfilActivo.id);
  }, [id]);

  const cargarDatos = (perfilId) => {
    setCargando(true);
    try {
      const todasLasTareas = getTareasDelPerfil(perfilId);
      const tareaEncontrada = todasLasTareas.find(t => t.id === id);
      
      if (!tareaEncontrada) {
        console.error('❌ Tarea no encontrada:', id);
        setTarea(null);
        setCargando(false);
        return;
      }
      
      // ✅ Asegurar que imágenes y videos sean arrays
      if (tareaEncontrada.imagenes) {
        tareaEncontrada.imagenes = Array.isArray(tareaEncontrada.imagenes) 
          ? tareaEncontrada.imagenes 
          : [];
      }
      if (tareaEncontrada.videos) {
        tareaEncontrada.videos = Array.isArray(tareaEncontrada.videos) 
          ? tareaEncontrada.videos 
          : [];
      }
      
      setTarea(tareaEncontrada);
      
      const todosLosApuntes = getApuntesDelPerfil(perfilId);
      const apuntesRelacionados = todosLosApuntes.filter(a => a.tareaId === id);
      setApuntes(apuntesRelacionados);
      
    } catch (error) {
      console.error('❌ Error cargando datos:', error);
    }
    setCargando(false);
  };

  // ✅ FUNCIÓN PARA ABRIR LIGHTBOX
  const handleImageClick = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleToggle = () => {
    if (!tarea || !perfil) return;
    
    const nuevaCompletada = !tarea.completada;
    const tareaActualizada = { ...tarea, completada: nuevaCompletada };
    
    const todasLasTareas = getTareasDelPerfil(perfil.id);
    const index = todasLasTareas.findIndex(t => t.id === tarea.id);
    if (index !== -1) {
      todasLasTareas[index] = tareaActualizada;
      guardarTareasEnPerfil(perfil.id, todasLasTareas);
    }
    
    setTarea(tareaActualizada);
    
    if (nuevaCompletada) {
      registrarResultadoTarea(tarea.materia, true);
      vibrateSuccess();
    }
  };

  const handleEliminar = () => {
    if (!tarea || !perfil) return;
    if (!confirm('¿Eliminar esta tarea?')) return;
    
    const todasLasTareas = getTareasDelPerfil(perfil.id);
    const nuevasTareas = todasLasTareas.filter(t => t.id !== tarea.id);
    guardarTareasEnPerfil(perfil.id, nuevasTareas);
    navigate('/tareas');
  };

  const handleGuardar = (datos) => {
    if (!perfil || !tarea) return;
    
    setGuardando(true);
    try {
      // ✅ Asegurar que imágenes y videos se guarden correctamente
      const imagenesGuardar = (datos.imagenes || []).map(img => ({
        id: img.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: img.url || img,
        nombre: img.nombre || 'imagen.jpg',
      }));

      const videosGuardar = (datos.videos || []).map(v => ({
        id: v.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: v.url || v,
        nombre: v.nombre || 'video.mp4',
      }));

      const tareaActualizada = {
        ...tarea,
        titulo: datos.titulo,
        materia: datos.materia,
        descripcion: datos.descripcion || '',
        fecha_entrega: datos.fecha_entrega,
        dificultad: datos.dificultad || 5,
        tipo: datos.tipo || 'tarea',
        imagenes: imagenesGuardar,
        videos: videosGuardar
      };
      
      const todasLasTareas = getTareasDelPerfil(perfil.id);
      const index = todasLasTareas.findIndex(t => t.id === tarea.id);
      if (index !== -1) {
        todasLasTareas[index] = tareaActualizada;
        guardarTareasEnPerfil(perfil.id, todasLasTareas);
      }
      
      setTarea(tareaActualizada);
      setEditando(false);
      setGuardando(false);
      
    } catch (error) {
      console.error('❌ Error actualizando tarea:', error);
      setGuardando(false);
    }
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
  const tieneImagenes = tarea.imagenes && Array.isArray(tarea.imagenes) && tarea.imagenes.length > 0;
  const tieneVideos = tarea.videos && Array.isArray(tarea.videos) && tarea.videos.length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-24">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditando(!editando)}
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
            <div className={cn('rounded-2xl border-2 p-5 space-y-4 bg-card', config.card, config.glow)}>
              <div className="flex items-center justify-between">
                <span className={cn('text-xs font-bold px-3 py-1 rounded-full border', config.badge)}>
                  {config.icon} {config.label}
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
                    icon: Calendar,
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
                <p className="text-sm text-foreground/80 leading-relaxed">{recomendacion}</p>
              </div>

              <button
                onClick={handleToggle}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-bold transition-all active:scale-95',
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

            {/* ✅ IMÁGENES CON LIGHTBOX (CLICKEABLES) */}
            {tieneImagenes && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">📸 Imágenes adjuntas ({tarea.imagenes.length})</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {tarea.imagenes.map((img, index) => (
                    <div 
                      key={index} 
                      className="relative aspect-square rounded-xl overflow-hidden border border-border cursor-pointer hover:border-primary/50 hover:scale-[1.02] transition-all"
                      onClick={() => handleImageClick(index)}
                    >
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

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">
                    📚 Apuntes relacionados ({apuntes.length})
                  </h3>
                </div>
                <Link
                  to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}&tareaId=${tarea.id}`}
                  className="text-xs text-primary font-bold hover:underline"
                >
                  + Nuevo Apunte
                </Link>
              </div>

              {apuntes.length === 0 ? (
                <div className="rounded-2xl border-2 border-border bg-card p-6 text-center">
                  <BookOpen className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No hay apuntes relacionados con esta tarea
                  </p>
                  <Link
                    to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}&tareaId=${tarea.id}`}
                    className="mt-3 text-sm text-primary font-bold hover:underline inline-block"
                  >
                    ✨ Crear apunte para esta tarea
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

      {/* ✅ LIGHTBOX PARA IMÁGENES */}
      <ImageLightbox
        images={tarea.imagenes || []}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}