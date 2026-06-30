import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, BarChart2, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcularPrioridad, getPrioridadConfig, calcularDiasRestantes } from '@/lib/sistemaExperto';

const TIPO_ICONS = {
  examen: '📝',
  trabajo: '📋',
  practica: '🔬',
  exposicion: '🎤',
  proyecto: '🏗️',
  quiz: '❓',
  tarea: '✏️',
};

export default function TarjetaTarea({ tarea, onToggleCompletada, compact = false }) {
  const resultado = calcularPrioridad(tarea);
  const config = getPrioridadConfig(tarea.completada ? 'verde' : resultado.prioridad);
  const diasRestantes = calcularDiasRestantes(tarea.fecha_entrega);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleCompletada) onToggleCompletada(tarea);
  };

  return (
    <Link to={`/tarea/${tarea.id}`}>
      <div className={cn(
        'relative rounded-xl border p-4 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] cursor-pointer',
        config.card,
        config.glow,
        tarea.completada && 'opacity-60',
        compact && 'p-3'
      )}>
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            {/* Toggle completada */}
            <button
              onClick={handleToggle}
              className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
            >
              {tarea.completada
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <Circle className={cn('w-4 h-4', config.text)} />
              }
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                <span className="text-base">{TIPO_ICONS[tarea.tipo] || '📄'}</span>
                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full border', config.badge)}>
                  {config.label}
                </span>
              </div>
              <h3 className={cn(
                'font-semibold text-sm leading-snug',
                tarea.completada ? 'line-through text-muted-foreground' : 'text-foreground'
              )}>
                {tarea.titulo}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">{tarea.materia}</p>
            </div>
          </div>

          {/* Puntuación */}
          {!compact && (
            <div className={cn(
              'flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold border',
              config.badge
            )}>
              {resultado.puntuacion}
            </div>
          )}
        </div>

        {/* Footer */}
        {!compact && (
          <div className="flex items-center gap-3 mt-3 pt-2 border-t border-white/5">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span className={cn(diasRestantes <= 2 && !tarea.completada ? config.text : '')}>
                {diasRestantes < 0
                  ? 'Vencida'
                  : diasRestantes === 0
                  ? 'Hoy'
                  : diasRestantes === 1
                  ? 'Mañana'
                  : `${diasRestantes}d`}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <BarChart2 className="w-3 h-3" />
              <span>{tarea.porcentaje_nota}% nota</span>
            </div>
            <div className="text-xs text-muted-foreground ml-auto">
              {tarea.fecha_entrega && format(parseISO(tarea.fecha_entrega), "d MMM", { locale: es })}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}