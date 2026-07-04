import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Tag, Image, Video, Link as LinkIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import ImageLightbox from '@/components/ImageLightbox';

const COLOR_MAP = {
  indigo:  { bg: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/30 dark:border-indigo-800/40',  text: 'text-indigo-600 dark:text-indigo-400',  dot: 'bg-indigo-500' },
  cyan:    { bg: 'bg-cyan-50 border-cyan-200 dark:bg-cyan-950/30 dark:border-cyan-800/40',      text: 'text-cyan-600 dark:text-cyan-400',    dot: 'bg-cyan-500' },
  emerald: { bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/40', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  amber:   { bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/40',    text: 'text-amber-600 dark:text-amber-400',   dot: 'bg-amber-500' },
  rose:    { bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800/40',      text: 'text-rose-600 dark:text-rose-400',    dot: 'bg-rose-500' },
  purple:  { bg: 'bg-purple-50 border-purple-200 dark:bg-purple-950/30 dark:border-purple-800/40', text: 'text-purple-600 dark:text-purple-400', dot: 'bg-purple-500' },
};

export default function TarjetaApunte({ apunte, compact = false }) {
  const color = COLOR_MAP[apunte.color || 'indigo'];
  const tieneImagenes = apunte.imagenes && apunte.imagenes.length > 0;
  const tieneVideos = apunte.videos && apunte.videos.length > 0;
  
  // ✅ ESTADO PARA LIGHTBOX
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  
  const extractPreview = (html) => {
    const temp = document.createElement('div');
    temp.innerHTML = html || '';
    return temp.textContent?.slice(0, 100) || '';
  };

  // ✅ Abrir lightbox al hacer clic en imagen
  const handleImageClick = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <Link to={`/apunte/${apunte.id}`}>
        <div className={cn(
          'rounded-xl border p-4 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] cursor-pointer',
          color.bg,
          compact && 'p-3'
        )}>
          <div className="flex items-start gap-2">
            <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', color.dot)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-1">
                  {apunte.titulo}
                </h3>
                <div className="flex items-center gap-0.5">
                  {tieneImagenes && (
                    <Image className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  )}
                  {tieneVideos && (
                    <Video className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  )}
                </div>
              </div>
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
                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/50 dark:bg-black/20 text-muted-foreground border border-border">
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

          {/* ✅ Miniaturas de imágenes clickeables */}
          {tieneImagenes && !compact && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {apunte.imagenes.slice(0, 4).map((img, idx) => (
                <div
                  key={img.id}
                  onClick={(e) => handleImageClick(e, idx)}
                  className="relative w-12 h-12 rounded-lg overflow-hidden border border-border/50 hover:border-primary/50 hover:scale-105 transition-all cursor-pointer flex-shrink-0"
                >
                  <img
                    src={img.url}
                    alt={img.nombre || 'Imagen'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {idx === 3 && apunte.imagenes.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">
                      +{apunte.imagenes.length - 4}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* ✅ LIGHTBOX */}
      <ImageLightbox
        images={apunte.imagenes || []}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}