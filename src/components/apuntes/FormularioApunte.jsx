import { useState, useEffect } from 'react';
import { X, Save, Loader2, Tag, Plus, Image, Link as LinkIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getDatosPerfilActivo, getTareasDelPerfil } from '@/lib/perfiles';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import SubirImagen from '@/components/SubirImagen';

const COLORES = [
  { value: 'indigo', label: 'Índigo', cls: 'bg-indigo-500' },
  { value: 'cyan', label: 'Cyan', cls: 'bg-cyan-500' },
  { value: 'emerald', label: 'Esmeralda', cls: 'bg-emerald-500' },
  { value: 'amber', label: 'Ámbar', cls: 'bg-amber-500' },
  { value: 'rose', label: 'Rosa', cls: 'bg-rose-500' },
  { value: 'purple', label: 'Morado', cls: 'bg-purple-500' },
];

export default function FormularioApunte({ apunte = null, onGuardar, onCancelar, cargando = false }) {
  const [materiasDelPerfil, setMateriasDelPerfil] = useState([]);
  const [tareasDelPerfil, setTareasDelPerfil] = useState([]);
  const [materiaPersonalizada, setMateriaPersonalizada] = useState('');
  const [tareaSeleccionada, setTareaSeleccionada] = useState('');

  const [form, setForm] = useState({
    titulo: '',
    materia: '',
    contenido: '',
    etiquetas: [],
    color: 'indigo',
    imagenes: [],
    videos: [],
    tareaId: '',
    tareaTitulo: '',
    ...apunte,
  });
  const [tagInput, setTagInput] = useState('');

  // ✅ Cargar materias y tareas del perfil
  useEffect(() => {
    try {
      const perfil = getDatosPerfilActivo();
      console.log('📋 Perfil en FormularioApunte:', perfil);
      setMateriasDelPerfil(Array.isArray(perfil?.materias) ? perfil.materias : []);
      
      // ✅ Cargar tareas del perfil
      if (perfil?.id) {
        const tareas = getTareasDelPerfil(perfil.id);
        // Solo mostrar tareas no completadas (opcional)
        const tareasPendientes = tareas.filter(t => !t.completada);
        setTareasDelPerfil(tareasPendientes);
        console.log('📋 Tareas cargadas para relacionar:', tareasPendientes);
      }
    } catch (error) {
      console.error('❌ Error cargando perfil en FormularioApunte:', error);
      setMateriasDelPerfil([]);
      setTareasDelPerfil([]);
    }
  }, []);

  // ✅ Si viene con tareaId predefinida, seleccionarla
  useEffect(() => {
    if (apunte?.tareaId) {
      setTareaSeleccionada(apunte.tareaId);
      const tareaEncontrada = tareasDelPerfil.find(t => t.id === apunte.tareaId);
      if (tareaEncontrada) {
        setForm(prev => ({
          ...prev,
          tareaId: apunte.tareaId,
          tareaTitulo: tareaEncontrada.titulo,
          materia: tareaEncontrada.materia || prev.materia
        }));
      }
    }
  }, [apunte?.tareaId, tareasDelPerfil]);

  // ✅ Cuando se selecciona una tarea, auto-completar materia
  useEffect(() => {
    if (tareaSeleccionada) {
      const tarea = tareasDelPerfil.find(t => t.id === tareaSeleccionada);
      if (tarea) {
        setForm(prev => ({
          ...prev,
          tareaId: tareaSeleccionada,
          tareaTitulo: tarea.titulo,
          materia: tarea.materia || prev.materia
        }));
      }
    } else {
      setForm(prev => ({
        ...prev,
        tareaId: '',
        tareaTitulo: ''
      }));
    }
  }, [tareaSeleccionada, tareasDelPerfil]);

  // Recuperar medios de localStorage (para web)
  useEffect(() => {
    if (!apunte?.imagenes?.length && !apunte?.videos?.length) {
      try {
        const mediaTemp = JSON.parse(localStorage.getItem('unefa_media_temp') || '[]');
        if (mediaTemp.length > 0) {
          const imagenes = mediaTemp.filter(m => !m.esVideo);
          const videos = mediaTemp.filter(m => m.esVideo);
          if (imagenes.length > 0) setForm(prev => ({ ...prev, imagenes }));
          if (videos.length > 0) setForm(prev => ({ ...prev, videos }));
        }
      } catch (e) {
        console.log('No se pudieron recuperar medios temporales');
      }
    }
  }, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.etiquetas.includes(tag)) {
      handleChange('etiquetas', [...form.etiquetas, tag]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    handleChange('etiquetas', form.etiquetas.filter(t => t !== tag));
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

 const handleSubmit = async (e) => {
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
    alert('Por favor selecciona o escribe una materia');
    return;
  }

  // Limpiar localStorage temporal después de guardar
  localStorage.removeItem('unefa_media_temp');

  // ✅ Asegurar que las imágenes y videos se guarden con URL completa
  const imagenesGuardar = form.imagenes.map(img => ({
    id: img.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    url: img.url || img,
    nombre: img.nombre || 'imagen.jpg',
  }));

  const videosGuardar = form.videos.map(v => ({
    id: v.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    url: v.url || v,
    nombre: v.nombre || 'video.mp4',
  }));

  const datosAGuardar = {
    ...form,
    materia: materiaFinal,
    tareaId: tareaSeleccionada || '',
    tareaTitulo: tareaSeleccionada ? form.tareaTitulo : '',
    imagenes: imagenesGuardar,
    videos: videosGuardar
  };

  console.log('📤 Enviando apunte con imágenes:', datosAGuardar);
  await onGuardar(datosAGuardar);
};

  const esOtra = form.materia === 'otra';
  const tieneTareas = tareasDelPerfil.length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Título */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          📌 Título *
        </label>
        <input
          type="text"
          value={form.titulo}
          onChange={e => handleChange('titulo', e.target.value)}
          placeholder="Ej: Leyes de Newton - Resumen"
          required
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
        />
      </div>

      {/* ✅ SELECTOR DE TAREAS RELACIONADAS */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <LinkIcon className="w-3 h-3" /> Relacionar con Tarea (opcional)
        </label>
        
        {tieneTareas ? (
          <select
            value={tareaSeleccionada}
            onChange={e => setTareaSeleccionada(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
          >
            <option value="">📌 Sin relación (apunte suelto)</option>
            {tareasDelPerfil.map(t => (
              <option key={t.id} value={t.id}>
                📝 {t.titulo} {t.materia ? `(${t.materia})` : ''}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm text-muted-foreground bg-muted/20 rounded-xl p-3 border border-border">
            💡 No hay tareas pendientes. Puedes crear este apunte sin relación.
          </p>
        )}

        {tareaSeleccionada && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 rounded-lg px-3 py-2 border border-primary/20">
            <LinkIcon className="w-3 h-3" />
            <span>Relacionado con: <strong>{form.tareaTitulo}</strong></span>
          </div>
        )}
      </div>

      {/* Materia */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          📚 Materia *
        </label>
        <select
          value={form.materia}
          onChange={e => handleChange('materia', e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
          required
        >
          <option value="">Selecciona una materia</option>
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
            placeholder="Escribe el nombre de la materia"
            className="w-full mt-2 px-4 py-3 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
            autoFocus
          />
        )}
      </div>

      {/* Color */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          🎨 Color de Identificación
        </label>
        <div className="flex gap-2">
          {COLORES.map(c => (
            <button
              key={c.value}
              type="button"
              onClick={() => handleChange('color', c.value)}
              className={cn(
                'w-7 h-7 rounded-full transition-all',
                c.cls,
                form.color === c.value ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-110' : 'opacity-60 hover:opacity-90'
              )}
              title={c.label}
            />
          ))}
        </div>
      </div>

      {/* Contenido */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          📝 Contenido *
        </label>
        <div className="rounded-lg overflow-hidden border border-border [&_.ql-toolbar]:bg-card [&_.ql-toolbar]:border-border [&_.ql-toolbar]:border-b [&_.ql-container]:bg-card [&_.ql-container]:border-0 [&_.ql-editor]:text-foreground [&_.ql-editor]:min-h-[150px] [&_.ql-editor.ql-blank::before]:text-muted-foreground/50">
          <ReactQuill
            value={form.contenido}
            onChange={val => handleChange('contenido', val)}
            placeholder="Escribe tus apuntes aquí..."
            theme="snow"
            modules={{
              toolbar: [
                ['bold', 'italic', 'underline'],
                [{ list: 'ordered' }, { list: 'bullet' }],
                ['blockquote', 'code-block'],
                ['clean']
              ]
            }}
          />
        </div>
      </div>

      {/* Subir imágenes y videos */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          <Image className="w-3 h-3" /> Archivos multimedia
        </label>
        <SubirImagen
          imagenes={form.imagenes}
          videos={form.videos}
          onAgregarImagen={handleAgregarImagen}
          onEliminarImagen={handleEliminarImagen}
          onAgregarVideo={handleAgregarVideo}
          onEliminarVideo={handleEliminarVideo}
          maxImages={20}
          maxVideos={20}
        />
      </div>

      {/* Etiquetas */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <Tag className="w-3 h-3" /> Etiquetas
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
            placeholder="Añadir etiqueta..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-card border-2 border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
          />
          <button
            type="button"
            onClick={addTag}
            className="px-4 py-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {form.etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {form.etiquetas.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary"
              >
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:opacity-70 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-2">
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
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/80 disabled:opacity-60 transition-all active:scale-95"
        >
          {cargando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Guardar
        </button>
      </div>
    </form>
  );
}