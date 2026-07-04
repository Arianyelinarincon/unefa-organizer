import { useState, useRef } from 'react';
import { Image, Video, Upload, X, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SubirImagen({
  imagenes = [],
  videos = [],
  onAgregarImagen,
  onEliminarImagen,
  onAgregarVideo,
  onEliminarVideo,
  maxImages = 20,
  maxVideos = 20,
  compact = false
}) {
  const [subiendo, setSubiendo] = useState(false);
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const cameraInputRef = useRef(null);

 const handleSubirArchivo = (e, tipo = 'imagen') => {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  const file = files[0];
  
  if (file.size > 50 * 1024 * 1024) {
  alert('❌ La imagen es demasiado grande. Máximo 50MB.');
  e.target.value = '';
  return;
}

  setSubiendo(true);
  
  // ✅ CONVERTIR A BASE64 PARA QUE SE GUARDE PERMANENTEMENTE
  const reader = new FileReader();
  reader.onload = (event) => {
    const url = event.target.result; // ✅ BASE64
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    
    const nuevoMedia = {
      id,
      url,
      nombre: file.name,
      file: file,
      esVideo: tipo === 'video'
    };

    console.log('📸 Nuevo archivo subido:', nuevoMedia);

    if (tipo === 'video') {
      if (videos.length >= maxVideos) {
        alert(`❌ Máximo ${maxVideos} videos permitidos`);
        setSubiendo(false);
        e.target.value = '';
        return;
      }
      onAgregarVideo(nuevoMedia);
    } else {
      if (imagenes.length >= maxImages) {
        alert(`❌ Máximo ${maxImages} imágenes permitidas`);
        setSubiendo(false);
        e.target.value = '';
        return;
      }
      onAgregarImagen(nuevoMedia);
    }

    setSubiendo(false);
    e.target.value = '';
  };
  reader.readAsDataURL(file);
};

  const handleTomarFoto = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const url = URL.createObjectURL(file);
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    
    const nuevaImagen = {
      id,
      url,
      nombre: `foto_${new Date().toISOString().slice(0, 10)}.jpg`,
      file: file,
      esVideo: false
    };

    console.log('📸 Foto tomada:', nuevaImagen);
    
    if (imagenes.length >= maxImages) {
      alert(`❌ Máximo ${maxImages} imágenes permitidas`);
      e.target.value = '';
      return;
    }
    
    onAgregarImagen(nuevaImagen);
    e.target.value = '';
  };

  const totalMedia = imagenes.length + videos.length;

  return (
    <div className="space-y-3">
      <div className={cn('flex gap-2 flex-wrap', compact ? 'gap-1' : 'gap-2')}>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={subiendo || imagenes.length >= maxImages}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed text-sm font-medium transition-all active:scale-95',
            imagenes.length >= maxImages
              ? 'border-muted/30 text-muted-foreground/50 cursor-not-allowed'
              : 'border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50'
          )}
        >
          <Upload className="w-4 h-4" />
          {compact ? 'Img' : 'Subir imagen'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleSubirArchivo(e, 'imagen')}
          className="hidden"
          multiple={false}
        />

        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          disabled={subiendo || videos.length >= maxVideos}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed text-sm font-medium transition-all active:scale-95',
            videos.length >= maxVideos
              ? 'border-muted/30 text-muted-foreground/50 cursor-not-allowed'
              : 'border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50'
          )}
        >
          <Video className="w-4 h-4" />
          {compact ? 'Vid' : 'Subir video'}
        </button>
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => handleSubirArchivo(e, 'video')}
          className="hidden"
          multiple={false}
        />

        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={subiendo || imagenes.length >= maxImages}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed text-sm font-medium transition-all active:scale-95',
            imagenes.length >= maxImages
              ? 'border-muted/30 text-muted-foreground/50 cursor-not-allowed'
              : 'border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50'
          )}
        >
          <Camera className="w-4 h-4" />
          {compact ? 'Foto' : 'Tomar foto'}
        </button>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleTomarFoto}
          className="hidden"
        />
      </div>

      <p className="text-[10px] text-muted-foreground">
        {totalMedia} archivo{totalMedia !== 1 ? 's' : ''} · 
        {imagenes.length > 0 && ` ${imagenes.length} imagen${imagenes.length !== 1 ? 'es' : ''}`}
        {imagenes.length > 0 && videos.length > 0 && ' · '}
        {videos.length > 0 && ` ${videos.length} video${videos.length !== 1 ? 's' : ''}`}
        {totalMedia === 0 && ' Sin archivos'}
      </p>

      {imagenes.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {imagenes.map((img) => (
            <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-border bg-muted/20">
              <img
                src={img.url}
                alt={img.nombre || 'Imagen'}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onEliminarImagen(img.id)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition opacity-0 group-hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {videos.map((video) => (
            <div key={video.id} className="relative group aspect-video rounded-xl overflow-hidden border border-border bg-black/5">
              <video
                src={video.url}
                className="w-full h-full object-cover"
                controls
                playsInline
                muted
              />
              <button
                type="button"
                onClick={() => onEliminarVideo(video.id)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition opacity-0 group-hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {subiendo && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-3 h-3 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          Subiendo archivo...
        </div>
      )}
    </div>
  );
}