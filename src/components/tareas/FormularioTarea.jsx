import { useState, useEffect } from 'react';
import { X, Save, Loader2, Calendar, BookOpen, AlertTriangle, Image } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcularPrioridad, getPrioridadConfig } from '@/lib/sistemaExperto';
import { getMaterias } from '@/lib/userProfile';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import SubirImagen from '@/components/SubirImagen';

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

const MATERIAS_SUGERIDAS = getMaterias();

export default function FormularioTarea({ tarea = null, onGuardar, onCancelar, cargando = false }) {
  const esEdicion = !!tarea;
  const hoy = format(new Date(), 'yyyy-MM-dd');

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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.titulo.trim()) {
      alert('Por favor ingresa un título');
      return;
    }
    if (!form.materia.trim()) {
      alert('Por favor ingresa una categoría');
      return;
    }
    if (!form.fecha_entrega) {
      alert('Por favor selecciona una fecha');
      return;
    }

    try {
      const resultado = calcularPrioridad(form);
      const datosAGuardar = {
        ...form,
        prioridad: resultado.prioridad,
        puntuacion_prioridad: resultado.puntuacion,
        imagenes: form.imagenes.map(img => ({
          id: img.id,
          url: img.url,
          nombre: img.nombre || 'imagen.jpg',
        })),
        videos: form.videos.map(v => ({
          id: v.id,
          url: v.url,
          nombre: v.nombre || 'video.mp4',
        }))
      };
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

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Preview del sistema experto */}
      {preview && previewConfig && (
        <div className={cn(
          'rounded-xl border-2 p-4 flex items-center gap-3 transition-all hover:scale-[1.02] bg-card',
          previewConfig.card
        )}>
          <span className="text-3xl">{previewConfig.icon}</span>
          <div>
            <p className={cn('text-sm font-bold', previewConfig.text)}>
              Prioridad {previewConfig.label} — {preview.puntuacion} pts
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
          📌 Título *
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

      {/* Materia / Categoría */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <BookOpen className="w-3 h-3" /> Categoría *
        </label>
        <input
          type="text"
          value={form.materia}
          onChange={e => handleChange('materia', e.target.value)}
          placeholder="Ej: Cálculo, Gimnasio, Proyectos, Personal..."
          required
          list="materias-list"
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
        />
        <datalist id="materias-list">
          {MATERIAS_SUGERIDAS.map(m => <option key={m} value={m} />)}
        </datalist>
      </div>

      {/* Tipo */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          🎯 Tipo de Actividad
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
          <span>😊 Fácil</span>
          <span>😐 Media</span>
          <span>😰 Difícil</span>
        </div>
      </div>

      {/* ===== IMÁGENES Y VIDEOS ===== */}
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
          maxImages={5}
          maxVideos={3}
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
          placeholder="📎 Agrega notas, enlaces, instrucciones o información adicional..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition resize-none"
        />
        <p className="text-[10px] text-muted-foreground">
          💡 Puedes pegar enlaces de YouTube, Google Drive, o escribir lo que necesites
        </p>
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-3">
        <button
          type="button"
          onClick={onCancelar}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-border text-muted-foreground text-sm font-medium hover:bg-muted/50 hover:border-primary/30 transition"
        >
          <X className="w-4 h-4" /> Cancelar
        </button>
        <button
          type="submit"
          disabled={cargando}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/80 disabled:opacity-60 transition-all"
        >
          {cargando
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <Save className="w-4 h-4" />
          }
          {esEdicion ? 'Actualizar' : '✨ Guardar'}
        </button>
      </div>
    </form>
  );
}