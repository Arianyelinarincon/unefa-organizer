import { useState, useEffect } from 'react';
import { X, Save, Loader2, Calendar, BookOpen, AlertTriangle, Image, PlusCircle, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcularPrioridad, getPrioridadConfig } from '@/lib/sistemaExperto';
import { getDatosPerfilActivo } from '@/lib/perfiles';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import SubirImagen from '@/components/SubirImagen';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const TIPOS = [
  { value: 'examen', label: 'Examen', icon: '📝' },
  { value: 'trabajo', label: 'Trabajo', icon: '📋' },
  { value: 'practica', label: 'Práctica', icon: '🔬' },
  { value: 'exposicion', label: 'Exposición', icon: '🎤' },
  { value: 'proyecto', label: 'Proyecto', icon: '🏗️' },
  { value: 'quiz', label: 'Quiz', icon: '❓' },
  { value: 'tarea', label: 'Tarea', icon: '✏️' },
  { value: 'entrenamiento', label: 'Entrenamiento', icon: '💪' },
  { value: 'personal', label: 'Personal', icon: '🧘' },
  { value: 'otro', label: 'Otro', icon: '📌' },
];

export default function FormularioTarea({ tarea = null, onGuardar, onCancelar, cargando = false }) {
  const esEdicion = !!tarea;
  const hoy = format(new Date(), 'yyyy-MM-dd');

  const [materiasDelPerfil, setMateriasDelPerfil] = useState([]);
  const [materiaPersonalizada, setMateriaPersonalizada] = useState('');

  const [apuntesAsociados, setApuntesAsociados] = useState([]);
  const [nuevoApunteContenido, setNuevoApunteContenido] = useState('');
  const [mostrarEditorApunte, setMostrarEditorApunte] = useState(false);

  const [form, setForm] = useState({
    titulo: '',
    materia: '',
    tipo: 'tarea',
    fecha_entrega: hoy,
    dificultad: 5,
    descripcion: '',
    completada: false,
    imagenes: [],
    videos: [],
    ...tarea,
  });

  const [preview, setPreview] = useState(null);

  useEffect(() => {
    try {
      const perfil = getDatosPerfilActivo();
      console.log('📋 Perfil en FormularioTarea:', perfil);
      setMateriasDelPerfil(Array.isArray(perfil?.materias) ? perfil.materias : []);
    } catch (error) {
      console.error('❌ Error cargando perfil en FormularioTarea:', error);
      setMateriasDelPerfil([]);
    }
  }, []);

  useEffect(() => {
    if (form.fecha_entrega && form.dificultad) {
      try {
        const resultado = calcularPrioridad(form);
        setPreview(resultado);
      } catch (error) {
        console.error('Error calculando prioridad:', error);
        setPreview(null);
      }
    }
  }, [form.fecha_entrega, form.dificultad]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAgregarImagen = (imagen) => {
    handleChange('imagenes', [...form.imagenes, imagen]);
  };

  const handleEliminarImagen = (id) => {
    handleChange('imagenes', form.imagenes.filter(img => img.id !== id));
  };

  const handleAgregarVideo = (video) => {
    handleChange('videos', [...form.videos, video]);
  };

  const handleEliminarVideo = (id) => {
    handleChange('videos', form.videos.filter(v => v.id !== id));
  };

  const handleAgregarApunte = () => {
    if (!nuevoApunteContenido.trim()) {
      alert('Por favor escribe algo en el apunte');
      return;
    }

    const nuevoApunte = {
      id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      titulo: `Apunte: ${form.titulo || 'Sin título'}`,
      materia: form.materia || 'Sin materia',
      contenido: nuevoApunteContenido,
      etiquetas: [],
      color: 'indigo',
      imagenes: [],
      videos: [],
      createdAt: new Date().toISOString(),
      tareaId: 'pending',
      tareaTitulo: form.titulo || 'Sin título'
    };

    setApuntesAsociados([...apuntesAsociados, nuevoApunte]);
    setNuevoApunteContenido('');
    setMostrarEditorApunte(false);
  };

  const handleEliminarApunte = (id) => {
    setApuntesAsociados(apuntesAsociados.filter(a => a.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.titulo.trim()) {
      alert('Por favor ingresa un título');
      return;
    }
    
    let materiaFinal = form.materia;
    if (materiaFinal === 'otra' && materiaPersonalizada.trim()) {
      materiaFinal = materiaPersonalizada.trim();
    }
    
    if (!materiaFinal.trim()) {
      alert('Por favor selecciona o escribe una categoría');
      return;
    }
    
    if (!form.fecha_entrega) {
      alert('Por favor selecciona una fecha');
      return;
    }

    try {
      const resultado = calcularPrioridad(form);
      
      const apuntesConTareaId = apuntesAsociados.map(a => ({
        ...a,
        tareaId: tarea?.id || 'pending',
        tareaTitulo: form.titulo
      }));

      // ✅ Asegurar que las imágenes y videos tengan URL válida
      const imagenesGuardar = (form.imagenes || []).map(img => ({
        id: img.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: img.url || img,
        nombre: img.nombre || 'imagen.jpg',
      }));

      const videosGuardar = (form.videos || []).map(v => ({
        id: v.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: v.url || v,
        nombre: v.nombre || 'video.mp4',
      }));

      const datosAGuardar = {
        ...form,
        materia: materiaFinal,
        prioridad: resultado.prioridad,
        puntuacion_prioridad: resultado.puntuacion,
        imagenes: imagenesGuardar,
        videos: videosGuardar,
        apuntesAsociados: apuntesConTareaId
      };
      
      console.log('📤 Enviando datos con imágenes:', datosAGuardar);
      onGuardar(datosAGuardar);
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Ocurrió un error al guardar la tarea. Por favor intenta de nuevo.');
    }
  };

  const previewConfig = preview ? getPrioridadConfig(preview.prioridad) : null;
  const fechaFormateada = form.fecha_entrega ? 
    format(new Date(form.fecha_entrega), "EEEE, d 'de' MMMM, yyyy", { locale: es }) : 
    '';

  const esOtra = form.materia === 'otra';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Preview SIN PUNTOS */}
      {preview && previewConfig && (
        <div className={cn(
          'rounded-xl border-2 p-4 flex items-center gap-3 transition-all hover:scale-[1.02] bg-card',
          previewConfig.card
        )}>
          <span className="text-3xl">{previewConfig.icon}</span>
          <div>
            <p className={cn('text-sm font-bold', previewConfig.text)}>
              Prioridad {previewConfig.label}
            </p>
            <p className="text-xs text-muted-foreground">
              {preview.diasRestantes >= 0 ? `${preview.diasRestantes} días restantes` : '⚠️ Fecha vencida'}
            </p>
          </div>
        </div>
      )}

      {/* Título */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          Título *
        </label>
        <input
          type="text"
          value={form.titulo}
          onChange={e => handleChange('titulo', e.target.value)}
          placeholder="Ej: Examen de Cálculo, Entrenamiento de pierna, Proyecto final..."
          required
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
        />
      </div>

      {/* Materia */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <BookOpen className="w-3 h-3" /> Categoría *
        </label>
        <select
          value={form.materia}
          onChange={e => handleChange('materia', e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
          required
        >
          <option value="">Selecciona una materia o actividad</option>
          {materiasDelPerfil.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
          {materiasDelPerfil.length > 0 && <option value="otra">➕ Otra (escribir manual)</option>}
          {materiasDelPerfil.length === 0 && <option value="otra">✏️ Escribir manualmente</option>}
        </select>

        {esOtra && (
          <input
            type="text"
            value={materiaPersonalizada}
            onChange={e => setMateriaPersonalizada(e.target.value)}
            placeholder="Escribe el nombre de la materia o actividad"
            className="w-full mt-2 px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
            autoFocus
          />
        )}
      </div>

      {/* Tipo - SIN EMOJIS */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          Tipo de Actividad
        </label>
        <div className="grid grid-cols-4 gap-2">
          {TIPOS.map(tipo => (
            <button
              key={tipo.value}
              type="button"
              onClick={() => handleChange('tipo', tipo.value)}
              className={cn(
                'flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-medium transition-all hover:scale-105 bg-card',
                form.tipo === tipo.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-primary/30'
              )}
            >
              <span className="text-xl">{tipo.icon}</span>
              <span className="text-[10px] leading-none">{tipo.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fecha */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <Calendar className="w-3 h-3" /> Fecha Límite *
        </label>
        <input
          type="date"
          value={form.fecha_entrega}
          onChange={e => handleChange('fecha_entrega', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition [color-scheme:dark]"
        />
        {fechaFormateada && (
          <p className="text-xs text-muted-foreground">
            📅 {fechaFormateada}
          </p>
        )}
      </div>

      {/* Dificultad */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center justify-between">
          <span className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Dificultad Estimada
          </span>
          <span className="text-primary font-bold text-lg">{form.dificultad}/10</span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={form.dificultad}
          onChange={e => handleChange('dificultad', Number(e.target.value))}
          className="w-full accent-primary h-2 rounded-full"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Fácil</span>
          <span>Media</span>
          <span>Difícil</span>
        </div>
      </div>

      {/* ===== SECCIÓN DE APUNTES ASOCIADOS ===== */}
      <div className="space-y-3 border-t-2 border-primary/20 bg-primary/5 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Apuntes asociados
            <span className="text-xs font-normal text-muted-foreground/70">
              ({apuntesAsociados.length})
            </span>
          </label>
          <button
            type="button"
            onClick={() => setMostrarEditorApunte(!mostrarEditorApunte)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/80 transition active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {mostrarEditorApunte ? 'Cancelar' : 'Agregar apunte'}
          </button>
        </div>

        {/* Editor de apunte */}
        {mostrarEditorApunte && (
          <div className="rounded-xl border-2 border-primary/20 bg-card p-3 space-y-3">
            <p className="text-xs text-muted-foreground">
              Escribe el contenido del apunte para esta tarea
            </p>
            <div className="rounded-lg overflow-hidden border border-border [&_.ql-toolbar]:bg-card [&_.ql-toolbar]:border-border [&_.ql-toolbar]:border-b [&_.ql-container]:bg-card [&_.ql-container]:border-0 [&_.ql-editor]:text-foreground [&_.ql-editor]:min-h-[100px] [&_.ql-editor.ql-blank::before]:text-muted-foreground/50">
              <ReactQuill
                value={nuevoApunteContenido}
                onChange={setNuevoApunteContenido}
                placeholder="Escribe tu apunte aquí..."
                theme="snow"
                modules={{
                  toolbar: [
                    ['bold', 'italic', 'underline'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['blockquote'],
                    ['clean']
                  ]
                }}
              />
            </div>
            
            <div className="border-t border-border pt-3">
              <label className="text-xs font-medium text-muted-foreground">
                Agregar imagen o video al apunte
              </label>
              <SubirImagen
                imagenes={[]}
                videos={[]}
                onAgregarImagen={(img) => {
                  const imageHtml = `<img src="${img.url}" alt="${img.nombre}" style="max-width:100%;border-radius:8px;margin:8px 0;" />`;
                  setNuevoApunteContenido(prev => prev + imageHtml);
                }}
                onAgregarVideo={(video) => {
                  const videoHtml = `<video src="${video.url}" controls style="max-width:100%;border-radius:8px;margin:8px 0;" />`;
                  setNuevoApunteContenido(prev => prev + videoHtml);
                }}
                maxImages={999}
                maxVideos={999}
                compact={true}
              />
            </div>
            
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  setMostrarEditorApunte(false);
                  setNuevoApunteContenido('');
                }}
                className="px-4 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted/50 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAgregarApunte}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/80 transition active:scale-95"
              >
                Agregar apunte
              </button>
            </div>
          </div>
        )}

        {/* Lista de apuntes asociados */}
        {apuntesAsociados.length > 0 && (
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {apuntesAsociados.map((apunte, index) => (
              <div
                key={apunte.id}
                className="flex items-start gap-2 p-3 rounded-xl bg-card border border-border"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    Apunte #{index + 1}
                  </p>
                  <div
                    className="text-[11px] text-muted-foreground line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: apunte.contenido }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleEliminarApunte(apunte.id)}
                  className="text-red-400 hover:text-red-600 transition flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== IMÁGENES Y VIDEOS - SIN LÍMITE ===== */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          <Image className="w-3 h-3" /> Archivos multimedia (opcional)
        </label>
        <SubirImagen
          imagenes={form.imagenes}
          videos={form.videos}
          onAgregarImagen={handleAgregarImagen}
          onEliminarImagen={handleEliminarImagen}
          onAgregarVideo={handleAgregarVideo}
          onEliminarVideo={handleEliminarVideo}
          maxImages={999}
          maxVideos={999}
        />
      </div>

      {/* Descripción / Notas */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          <BookOpen className="w-3 h-3" /> Notas / Instrucciones
        </label>
        <textarea
          value={form.descripcion}
          onChange={e => handleChange('descripcion', e.target.value)}
          placeholder="Agrega notas, enlaces, instrucciones o información adicional..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition resize-none"
        />
        <p className="text-[10px] text-muted-foreground">
          Puedes pegar enlaces de YouTube, Google Drive, o escribir lo que necesites
        </p>
      </div>

      {/* Botones - SIN EMOJIS */}
      <div className="flex gap-3 pt-3">
        <button
          type="button"
          onClick={onCancelar}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-border text-muted-foreground text-sm font-medium hover:bg-muted/50 hover:border-primary/30 transition active:scale-95"
        >
          <X className="w-4 h-4" /> Cancelar
        </button>
        <button
          type="submit"
          disabled={cargando}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/80 disabled:opacity-60 transition-all active:scale-95"
        >
          {cargando
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <Save className="w-4 h-4" />
          }
          {esEdicion ? 'Actualizar' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}