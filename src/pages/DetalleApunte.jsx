import { vibrateDelete } from '@/lib/vibration';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, BookOpen, Tag, GraduationCap, Image, Video, Link as LinkIcon, Play, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import FormularioApunte from '@/components/apuntes/FormularioApunte';
import { getPerfilActivo, getTareasDelPerfil, getApuntesDelPerfil, guardarApuntesEnPerfil } from '@/lib/perfiles';
import ImageLightbox from '@/components/ImageLightbox';

const COLOR_MAP = {
  indigo:  { bg: 'bg-indigo-50 border-indigo-200',  text: 'text-indigo-500',  dot: 'bg-indigo-400' },
  cyan:    { bg: 'bg-cyan-50 border-cyan-200',      text: 'text-cyan-600',    dot: 'bg-cyan-400' },
  emerald: { bg: 'bg-emerald-50 border-emerald-200',text: 'text-emerald-600', dot: 'bg-emerald-400' },
  amber:   { bg: 'bg-amber-50 border-amber-200',    text: 'text-amber-600',   dot: 'bg-amber-400' },
  rose:    { bg: 'bg-rose-50 border-rose-200',      text: 'text-rose-500',    dot: 'bg-rose-400' },
  purple:  { bg: 'bg-purple-50 border-purple-200',  text: 'text-purple-500',  dot: 'bg-purple-400' },
};

export default function DetalleApunte() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [apunte, setApunte] = useState(null);
  const [tareasRelacionadas, setTareasRelacionadas] = useState([]);
  const [tareaRelacionada, setTareaRelacionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [perfilId, setPerfilId] = useState(null);

  // ✅ ESTADOS PARA LIGHTBOX
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxType, setLightboxType] = useState('image');

  useEffect(() => {
    const perfil = getPerfilActivo();
    if (!perfil) {
      navigate('/login', { replace: true });
      return;
    }
    setPerfilId(perfil.id);
    cargarDatos(perfil.id);
  }, [id]);

  const cargarDatos = (perfilId) => {
    setCargando(true);
    try {
      const todosLosApuntes = getApuntesDelPerfil(perfilId);
      const apunteEncontrado = todosLosApuntes.find(a => a.id === id);
      
      if (!apunteEncontrado) {
        console.error('❌ Apunte no encontrado:', id);
        setApunte(null);
        setCargando(false);
        return;
      }
      
      setApunte(apunteEncontrado);
      
      const todasLasTareas = getTareasDelPerfil(perfilId);
      const relacionadas = todasLasTareas.filter(t =>
        t && !t.completada &&
        t.materia?.toLowerCase().trim() === apunteEncontrado.materia?.toLowerCase().trim()
      );
      setTareasRelacionadas(relacionadas);
      
      if (apunteEncontrado.tareaId) {
        const tareaEspecifica = todasLasTareas.find(t => t.id === apunteEncontrado.tareaId);
        if (tareaEspecifica) {
          setTareaRelacionada(tareaEspecifica);
          console.log('✅ Tarea relacionada encontrada:', tareaEspecifica.titulo);
        } else {
          if (apunteEncontrado.tareaId) {
            const apuntesActualizados = todosLosApuntes.map(a => {
              if (a.id === apunteEncontrado.id) {
                return { ...a, tareaId: '', tareaTitulo: '' };
              }
              return a;
            });
            guardarApuntesEnPerfil(perfilId, apuntesActualizados);
            setApunte(prev => ({ ...prev, tareaId: '', tareaTitulo: '' }));
          }
        }
      }
      
    } catch (error) {
      console.error('❌ Error cargando datos:', error);
    }
    setCargando(false);
  };

  const handleGuardar = (datos) => {
    if (!perfilId || !apunte) return;
    
    setGuardando(true);
    try {
      const todosLosApuntes = getApuntesDelPerfil(perfilId);
      const index = todosLosApuntes.findIndex(a => a.id === apunte.id);
      if (index !== -1) {
        const apunteActualizado = {
          ...apunte,
          ...datos,
          tareaId: datos.tareaId || '',
          tareaTitulo: datos.tareaTitulo || ''
        };
        todosLosApuntes[index] = apunteActualizado;
        guardarApuntesEnPerfil(perfilId, todosLosApuntes);
        setApunte(apunteActualizado);
        setEditando(false);
        setGuardando(false);
        cargarDatos(perfilId);
      }
    } catch (error) {
      console.error('❌ Error actualizando apunte:', error);
      setGuardando(false);
    }
  };

  const handleEliminar = () => {
    if (!perfilId || !apunte) return;
    if (!confirm('¿Eliminar este apunte?')) return;
    
    vibrateDelete();
    
    const todosLosApuntes = getApuntesDelPerfil(perfilId);
    const nuevosApuntes = todosLosApuntes.filter(a => a.id !== apunte.id);
    guardarApuntesEnPerfil(perfilId, nuevosApuntes);
    navigate('/apuntes');
  };

  // ✅ FUNCIONES PARA LIGHTBOX
  const handleImageClick = (index) => {
    setLightboxIndex(index);
    setLightboxType('image');
    setLightboxOpen(true);
  };

  const handleVideoClick = (index) => {
    setLightboxIndex(index);
    setLightboxType('video');
    setLightboxOpen(true);
  };

  if (cargando) {
    return (
      <div className="px-4 py-6 space-y-4 max-w-lg mx-auto">
        <div className="h-8 w-32 rounded bg-card border border-border animate-pulse" />
        <div className="h-40 rounded-xl bg-card border border-border animate-pulse" />
      </div>
    );
  }

  if (!apunte) {
    return (
      <div className="px-4 py-12 text-center max-w-lg mx-auto">
        <p className="text-muted-foreground">Apunte no encontrado</p>
        <Link to="/apuntes" className="mt-3 text-sm text-primary hover:underline block">
          ← Volver a apuntes
        </Link>
      </div>
    );
  }

  const color = COLOR_MAP[apunte.color || 'indigo'];
  const tieneImagenes = apunte.imagenes && Array.isArray(apunte.imagenes) && apunte.imagenes.length > 0;
  const tieneVideos = apunte.videos && Array.isArray(apunte.videos) && apunte.videos.length > 0;
  const tieneTareaRelacionada = tareaRelacionada && tareaRelacionada.id;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-28">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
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
            <h2 className="text-lg font-display font-bold text-foreground">Editar Apunte</h2>
            <FormularioApunte
              apunte={apunte}
              onGuardar={handleGuardar}
              onCancelar={() => setEditando(false)}
              cargando={guardando}
            />
          </div>
        ) : (
          <>
            <div className={cn('rounded-2xl border p-5 space-y-3', color.bg)}>
              <div className="flex items-center gap-2">
                <div className={cn('w-3 h-3 rounded-full', color.dot)} />
                <span className={cn('text-xs font-semibold', color.text)}>{apunte.materia}</span>
              </div>
              <h1 className="text-xl font-display font-bold text-foreground leading-snug">
                {apunte.titulo}
              </h1>
              {apunte.updated_date && (
                <p className="text-[11px] text-muted-foreground">
                  Actualizado: {format(parseISO(apunte.updated_date), "d 'de' MMMM, yyyy", { locale: es })}
                </p>
              )}
              {apunte.etiquetas && apunte.etiquetas.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  <Tag className="w-3 h-3 text-muted-foreground mt-0.5" />
                  {apunte.etiquetas.map((tag, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div
                className={cn(
                  "prose prose-sm max-w-none",
                  "text-foreground/85",
                  "dark:prose-invert",
                  "[&_h1]:text-foreground [&_h2]:text-foreground [&_h3]:text-foreground",
                  "[&_p]:text-foreground/85 [&_li]:text-foreground/85",
                  "[&_strong]:text-foreground [&_strong]:font-bold",
                  "[&_code]:bg-muted [&_code]:px-1 [&_code]:rounded [&_code]:text-foreground",
                  "[&_blockquote]:border-l-primary/40 [&_blockquote]:text-foreground/75",
                  "[&_a]:text-primary [&_a]:hover:underline",
                  "dark:[&_code]:bg-muted/30 dark:[&_code]:text-foreground"
                )}
                dangerouslySetInnerHTML={{ __html: apunte.contenido }}
              />
            </div>

            {/* ✅ TAREA RELACIONADA (ESPECÍFICA) */}
            {tieneTareaRelacionada && (
              <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">📌 Relacionado con:</span>
                  <Link 
                    to={`/tarea/${tareaRelacionada.id}`}
                    className="text-sm text-primary font-bold hover:underline truncate"
                  >
                    {tareaRelacionada.titulo}
                  </Link>
                </div>
                {tareaRelacionada.materia && (
                  <p className="text-xs text-muted-foreground mt-1 ml-6">
                    📚 {tareaRelacionada.materia}
                  </p>
                )}
              </div>
            )}

            {/* ✅ IMÁGENES CLICKEABLES CON LIGHTBOX */}
            {tieneImagenes && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">📸 Imágenes ({apunte.imagenes.length})</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {apunte.imagenes.map((img, index) => (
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

            {/* ✅ VIDEOS CLICKEABLES CON LIGHTBOX */}
            {tieneVideos && (
              <div className="rounded-2xl border-2 border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Video className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">🎬 Videos ({apunte.videos.length})</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {apunte.videos.map((video, index) => (
                    <div 
                      key={index} 
                      className="relative aspect-video rounded-xl overflow-hidden border border-border bg-black/5 cursor-pointer hover:border-primary/50 hover:scale-[1.02] transition-all group"
                      onClick={() => handleVideoClick(index)}
                    >
                      <video
                        src={video.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition">
                        <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center">
                          <Play className="w-6 h-6 text-primary ml-1" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ✅ TAREAS RELACIONADAS POR MATERIA */}
            {tareasRelacionadas.length > 0 && !tieneTareaRelacionada && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">
                    📝 Tareas de {apunte.materia}
                  </h3>
                </div>
                <div className="space-y-2">
                  {tareasRelacionadas.slice(0, 3).map(tarea => (
                    <Link key={tarea.id} to={`/tarea/${tarea.id}`}>
                      <div className="rounded-lg border border-border bg-card/50 px-3 py-2.5 flex items-center gap-2 hover:bg-card transition">
                        <span className="text-sm">📝</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{tarea.titulo}</p>
                          <p className="text-[10px] text-muted-foreground">{tarea.fecha_entrega}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* ✅ BOTÓN PARA CREAR TAREA RELACIONADA */}
            {!tieneTareaRelacionada && (
              <div className="text-center">
                <Link
                  to={`/nueva-tarea?materia=${encodeURIComponent(apunte.materia)}`}
                  className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline"
                >
                  ✨ Crear tarea para esta materia
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* ✅ LIGHTBOX PARA IMÁGENES Y VIDEOS */}
      <ImageLightbox
        images={apunte.imagenes || []}
        videos={apunte.videos || []}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        type={lightboxType}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}