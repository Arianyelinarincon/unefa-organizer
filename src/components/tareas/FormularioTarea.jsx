import { useState, useEffect } from 'react';
import { X, Save, Loader2, Calendar, BookOpen, BarChart2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcularPrioridad, getPrioridadConfig } from '@/lib/sistemaExperto';
import { getMaterias } from '@/lib/userProfile';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const TIPOS = [
  { value: 'examen', label: 'Examen', icon: '📝' },
  { value: 'trabajo', label: 'Trabajo', icon: '📋' },
  { value: 'practica', label: 'Práctica', icon: '🔬' },
  { value: 'exposicion', label: 'Exposición', icon: '🎤' },
  { value: 'proyecto', label: 'Proyecto', icon: '🏗️' },
  { value: 'quiz', label: 'Quiz', icon: '❓' },
  { value: 'tarea', label: 'Tarea', icon: '✏️' },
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
    porcentaje_nota: 20,
    dificultad: 5,
    descripcion: '',
    completada: false,
    ...tarea,
  });

  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (form.fecha_entrega && form.porcentaje_nota && form.dificultad) {
      setPreview(calcularPrioridad(form));
    }
  }, [form.fecha_entrega, form.porcentaje_nota, form.dificultad]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.materia.trim()) return;
    const resultado = calcularPrioridad(form);
    onGuardar({
      ...form,
      prioridad: resultado.prioridad,
      puntuacion_prioridad: resultado.puntuacion,
    });
  };

  const previewConfig = preview ? getPrioridadConfig(preview.prioridad) : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Preview del sistema experto */}
      {preview && previewConfig && (
        <div className={cn(
          'rounded-xl border p-3 flex items-center gap-3 transition-all',
          previewConfig.card
        )}>
          <span className="text-2xl">{previewConfig.icon}</span>
          <div>
            <p className={cn('text-sm font-semibold', previewConfig.text)}>
              Prioridad {previewConfig.label} — {preview.puntuacion} pts
            </p>
            <p className="text-xs text-muted-foreground">
              {preview.diasRestantes >= 0 ? `${preview.diasRestantes} días restantes` : 'Fecha vencida'}
            </p>
          </div>
        </div>
      )}

      {/* Título */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Título *
        </label>
        <input
          type="text"
          value={form.titulo}
          onChange={e => handleChange('titulo', e.target.value)}
          placeholder="Ej: Examen Parcial de Cálculo II"
          required
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      {/* Materia */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <BookOpen className="w-3 h-3" /> Materia *
        </label>
        <input
          type="text"
          value={form.materia}
          onChange={e => handleChange('materia', e.target.value)}
          placeholder="Ej: Cálculo II"
          required
          list="materias-list"
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
        <datalist id="materias-list">
          {MATERIAS_SUGERIDAS.map(m => <option key={m} value={m} />)}
        </datalist>
      </div>

      {/* Tipo */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Tipo de Evaluación
        </label>
        <div className="grid grid-cols-4 gap-2">
          {TIPOS.map(tipo => (
            <button
              key={tipo.value}
              type="button"
              onClick={() => handleChange('tipo', tipo.value)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-lg border text-xs font-medium transition-all',
                form.tipo === tipo.value
                  ? 'bg-primary/20 border-primary/50 text-primary'
                  : 'bg-secondary border-border text-muted-foreground hover:border-primary/30'
              )}
            >
              <span className="text-base">{tipo.icon}</span>
              <span className="text-[10px] leading-none">{tipo.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fecha */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <Calendar className="w-3 h-3" /> Fecha de Entrega *
        </label>
        <input
          type="date"
          value={form.fecha_entrega}
          onChange={e => handleChange('fecha_entrega', e.target.value)}
          required
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition [color-scheme:dark]"
        />
      </div>

      {/* Porcentaje nota */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center justify-between">
          <span className="flex items-center gap-1">
            <BarChart2 className="w-3 h-3" /> Peso en Nota Final
          </span>
          <span className="text-primary font-bold">{form.porcentaje_nota}%</span>
        </label>
        <input
          type="range"
          min="5"
          max="100"
          step="5"
          value={form.porcentaje_nota}
          onChange={e => handleChange('porcentaje_nota', Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>5%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
        </div>
      </div>

      {/* Dificultad */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center justify-between">
          <span className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Dificultad Estimada
          </span>
          <span className="text-primary font-bold">{form.dificultad}/10</span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={form.dificultad}
          onChange={e => handleChange('dificultad', Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Fácil</span><span>Media</span><span>Difícil</span>
        </div>
      </div>

      {/* Descripción */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Descripción (opcional)
        </label>
        <textarea
          value={form.descripcion}
          onChange={e => handleChange('descripcion', e.target.value)}
          placeholder="Temas a cubrir, instrucciones, etc."
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-none"
        />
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