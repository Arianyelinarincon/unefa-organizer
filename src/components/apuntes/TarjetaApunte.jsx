import { Link } from 'react-router-dom';
import { BookOpen, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const COLOR_MAP = {
  indigo:  { bg: 'bg-indigo-50 border-indigo-200',  text: 'text-indigo-500',  dot: 'bg-indigo-400' },
  cyan:    { bg: 'bg-cyan-50 border-cyan-200',      text: 'text-cyan-600',    dot: 'bg-cyan-400' },
  emerald: { bg: 'bg-emerald-50 border-emerald-200',text: 'text-emerald-600', dot: 'bg-emerald-400' },
  amber:   { bg: 'bg-amber-50 border-amber-200',    text: 'text-amber-600',   dot: 'bg-amber-400' },
  rose:    { bg: 'bg-rose-50 border-rose-200',      text: 'text-rose-500',    dot: 'bg-rose-400' },
  purple:  { bg: 'bg-purple-50 border-purple-200',  text: 'text-purple-500',  dot: 'bg-purple-400' },
};

export default function TarjetaApunte({ apunte, compact = false }) {
  const color = COLOR_MAP[apunte.color || 'indigo'];
  const extractPreview = (html) => {
    const temp = document.createElement('div');
    temp.innerHTML = html || '';
    return temp.textContent?.slice(0, 100) || '';
  };

  return (
    <Link to={`/apunte/${apunte.id}`}>
      <div className={cn(
        'rounded-xl border p-4 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] cursor-pointer',
        color.bg
      )}>
        <div className="flex items-start gap-2">
          <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', color.dot)} />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-1">
              {apunte.titulo}
            </h3>
            <p className={cn('text-xs font-medium mt-0.5', color.text)}>
              {apunte.materia}
            </p>
            {!compact && (
              <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                {extractPreview(apunte.contenido)}
              </p>
            )}
          </div>
        </div>

        {!compact && apunte.etiquetas?.length > 0 && (
          <div className="flex items-center gap-1.5 mt-3 flex-wrap">
            <Tag className="w-3 h-3 text-muted-foreground" />
            {apunte.etiquetas.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
                {tag}
              </span>
            ))}
          </div>
        )}

        {!compact && (
          <p className="text-[10px] text-muted-foreground mt-2">
            {apunte.updated_date && format(parseISO(apunte.updated_date), "d MMM yyyy", { locale: es })}
          </p>
        )}
      </div>
    </Link>
  );
}