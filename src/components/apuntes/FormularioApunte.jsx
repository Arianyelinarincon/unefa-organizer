import { useState } from 'react';
import { X, Save, Loader2, Tag, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getMaterias } from '@/lib/userProfile';
import ReactQuill from 'react-quill';

const COLORES = [
  { value: 'indigo', label: 'Índigo', cls: 'bg-indigo-500' },
  { value: 'cyan', label: 'Cyan', cls: 'bg-cyan-500' },
  { value: 'emerald', label: 'Esmeralda', cls: 'bg-emerald-500' },
  { value: 'amber', label: 'Ámbar', cls: 'bg-amber-500' },
  { value: 'rose', label: 'Rosa', cls: 'bg-rose-500' },
  { value: 'purple', label: 'Morado', cls: 'bg-purple-500' },
];

const MATERIAS_SUGERIDAS = getMaterias();

export default function FormularioApunte({ apunte = null, onGuardar, onCancelar, cargando = false }) {
  const [form, setForm] = useState({
    titulo: '',
    materia: '',
    contenido: '',
    etiquetas: [],
    color: 'indigo',
    ...apunte,
  });
  const [tagInput, setTagInput] = useState('');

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.materia.trim()) return;
    onGuardar(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Título */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Título *
        </label>
        <input
          type="text"
          value={form.titulo}
          onChange={e => handleChange('titulo', e.target.value)}
          placeholder="Ej: Leyes de Newton - Resumen"
          required
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      {/* Materia */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Materia *
        </label>
        <input
          type="text"
          value={form.materia}
          onChange={e => handleChange('materia', e.target.value)}
          placeholder="Ej: Física I"
          required
          list="materias-apunte-list"
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
        <datalist id="materias-apunte-list">
          {MATERIAS_SUGERIDAS.map(m => <option key={m} value={m} />)}
        </datalist>
      </div>

      {/* Color */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Color de Identificación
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
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Contenido *
        </label>
        <div className="rounded-lg overflow-hidden border border-border [&_.ql-toolbar]:bg-secondary [&_.ql-toolbar]:border-border [&_.ql-toolbar]:border-b [&_.ql-container]:bg-secondary [&_.ql-container]:border-0 [&_.ql-editor]:text-foreground [&_.ql-editor]:min-h-[150px] [&_.ql-editor.ql-blank::before]:text-muted-foreground/50">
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

      {/* Etiquetas */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <Tag className="w-3 h-3" /> Etiquetas
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
            placeholder="Añadir etiqueta..."
            className="flex-1 px-3 py-2 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          />
          <button
            type="button"
            onClick={addTag}
            className="px-3 py-2 rounded-lg bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {form.etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {form.etiquetas.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary"
              >
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:text-white ml-0.5">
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
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-muted-foreground text-sm font-medium hover:bg-secondary transition"
        >
          <X className="w-4 h-4" /> Cancelar
        </button>
        <button
          type="submit"
          disabled={cargando}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 transition"
        >
          {cargando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Guardar
        </button>
      </div>
    </form>
  );
}