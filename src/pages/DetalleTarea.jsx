import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { calcularPrioridad, getPrioridadConfig, getRecomendacion } from '@/lib/sistemaExperto';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ArrowLeft, Edit2, Trash2, CheckCircle2, Circle,
  Clock, BarChart2, Zap, BookOpen, AlertTriangle, Brain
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

    // Relación inteligente: apuntes de la misma materia
    if (tareaObj?.materia) {
      const relacionados = todosApuntes.filter(a =>
        a.materia?.toLowerCase().trim() === tareaObj.materia?.toLowerCase().trim()
      );
      setApuntes(relacionados);
    }

    setCargando(false);
  };

  const handleToggle = async () => {
    await base44.entities.Tarea.update(tarea.id, { completada: !tarea.completada });
    setTarea(prev => ({ ...prev, completada: !prev.completada }));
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
        <p className="text-muted-foreground">Tarea no encontrada</p>
        <Link to="/tareas" className="mt-3 text-sm text-primary hover:underline block">
          ← Volver a tareas
        </Link>
      </div>
    );
  }

  const resultado = calcularPrioridad(tarea);
  const config = getPrioridadConfig(tarea.completada ? 'verde' : resultado.prioridad);
  const recomendacion = getRecomendacion(resultado);

  const TIPO_ICONS = {
    examen: '📝', trabajo: '📋', practica: '🔬',
    exposicion: '🎤', proyecto: '🏗️', quiz: '❓', tarea: '✏️',
  };

  return (
    <div className="px-4 py-6 space-y-5 max-w-lg mx-auto">
      {/* Nav */}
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
            className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition"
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
          <h2 className="text-lg font-display font-bold">Editar Tarea</h2>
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
          <div className={cn('rounded-2xl border p-5 space-y-4', config.card, config.glow)}>
            {/* Badge de prioridad */}
            <div className="flex items-center justify-between">
              <span className={cn('text-xs font-semibold px-3 py-1 rounded-full border', config.badge)}>
                {config.icon} {config.label} · {resultado.puntuacion} pts
              </span>
              <span className="text-2xl">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
            </div>

            {/* Título y materia */}
            <div>
              <h1 className={cn(
                'text-xl font-display font-bold leading-snug',
                tarea.completada ? 'line-through text-muted-foreground' : 'text-foreground'
              )}>
                {tarea.titulo}
              </h1>
              <p className={cn('text-sm font-medium mt-1', config.text)}>{tarea.materia}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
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
                { icon: BarChart2, label: 'Nota', value: `${tarea.porcentaje_nota}%` },
                { icon: Zap, label: 'Dificultad', value: `${tarea.dificultad}/10` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-lg bg-black/20 p-2.5 text-center">
                  <Icon className={cn('w-3.5 h-3.5 mx-auto mb-1', config.text)} />
                  <p className="text-xs font-bold text-foreground">{value}</p>
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>

            {/* Fecha */}
            {tarea.fecha_entrega && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                {format(parseISO(tarea.fecha_entrega), "EEEE d 'de' MMMM, yyyy", { locale: es })}
              </div>
            )}

            {/* Toggle completada */}
            <button
              onClick={handleToggle}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all',
                tarea.completada
                  ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                  : 'bg-white/5 border-white/10 text-foreground hover:bg-white/10'
              )}
            >
              {tarea.completada
                ? <><CheckCircle2 className="w-4 h-4" /> Completada — marcar pendiente</>
                : <><Circle className="w-4 h-4" /> Marcar como completada</>
              }
            </button>
          </div>

          {/* Descripción */}
          {tarea.descripcion && (
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Descripción
              </h3>
              <p className="text-sm text-foreground/80 leading-relaxed">{tarea.descripcion}</p>
            </div>
          )}

          {/* Recomendación del Sistema Experto */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-semibold text-primary uppercase tracking-wide">
                Sistema Experto
              </h3>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">{recomendacion}</p>

            {/* Desglose del score */}
            <div className="mt-3 space-y-1.5">
              {[
                { label: 'Urgencia (45%)', score: resultado.detalle.scoreUrgencia, peso: 0.45 },
                { label: 'Peso nota (35%)', score: resultado.detalle.scorePesoNota, peso: 0.35 },
                { label: 'Dificultad (20%)', score: resultado.detalle.scoreDificultad, peso: 0.20 },
              ].map(({ label, score, peso }) => (
                <div key={label}>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                    <span>{label}</span>
                    <span>{Math.round(score * peso)}pts</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary/60 transition-all"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Apuntes relacionados */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Apuntes de {tarea.materia}
                </h3>
              </div>
              <Link
                to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}`}
                className="text-xs text-primary hover:underline"
              >
                + Nuevo
              </Link>
            </div>

            {apuntes.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-5 text-center">
                <BookOpen className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">
                  No hay apuntes de {tarea.materia} aún
                </p>
                <Link
                  to={`/nuevo-apunte?materia=${encodeURIComponent(tarea.materia)}`}
                  className="mt-2 text-xs text-primary hover:underline block"
                >
                  Crear primer apunte →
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
  );
}