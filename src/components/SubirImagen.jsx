import { useState, useRef } from 'react';
import { Camera, X, Image as ImageIcon, Trash2, Upload, Video, File, AlertCircle } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { cn } from '@/lib/utils';
import { guardarMediaEnLocal } from '@/lib/mediaStorage';

export default function SubirImagen({ 
  imagenes = [], 
  videos = [], 
  onAgregarImagen, 
  onEliminarImagen,
  onAgregarVideo,
  onEliminarVideo,
  maxImages = 10,
  maxVideos = 5
}) {
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const isNative = Capacitor.isNativePlatform();

  const handleSeleccionarArchivos = (e, tipo) => {
    const files = Array.from(e.target.files);
    setCargando(true);
    setError(null);

    files.forEach(file => {
      // ===== SIN LÍMITE DE TAMAÑO =====
      // Solo verificamos que sea una imagen o video válido
      if (tipo === 'imagen' && !file.type.startsWith('image/')) {
        setError(`El archivo "${file.name}" no es una imagen válida.`);
        setCargando(false);
        return;
      }
      if (tipo === 'video' && !file.type.startsWith('video/')) {
        setError(`El archivo "${file.name}" no es un video válido.`);
        setCargando(false);
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const nuevoArchivo = {
          id: Date.now() + Math.random() * 1000,
          url: event.target.result,
          nombre: file.name,
          tipo: file.type,
          tamaño: file.size,
          esVideo: tipo === 'video',
        };
        
        // En web, guardar en localStorage temporalmente
        if (!isNative) {
          try {
            const mediaTemp = JSON.parse(localStorage.getItem('unefa_media_temp') || '[]');
            mediaTemp.push(nuevoArchivo);
            localStorage.setItem('unefa_media_temp', JSON.stringify(mediaTemp));
          } catch (e) {
            console.warn('No se pudo guardar en localStorage (archivo muy grande)');
          }
        }
        
        if (tipo === 'video') {
          onAgregarVideo(nuevoArchivo);
        } else {
          onAgregarImagen(nuevoArchivo);
        }
      };
      reader.onerror = () => {
        setError('Error al leer el archivo. Intenta de nuevo.');
        setCargando(false);
      };
      reader.readAsDataURL(file);
    });
    
    setTimeout(() => setCargando(false), 1000);
    e.target.value = '';
  };

  const handleTomarFoto = () => {
    fileInputRef.current?.click();
  };

  const totalMedios = imagenes.length + videos.length;

  return (
    <div className="space-y-3">
      {/* ===== AVISO PARA WEB ===== */}
      {!isNative && (
        <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800/30 rounded-xl p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-medium text-yellow-700 dark:text-yellow-400">
              ⚠️ Modo web - Las imágenes se guardan temporalmente
            </p>
            <p className="text-[10px] text-yellow-600 dark:text-yellow-500">
              Para guardarlas permanentemente, usa la versión móvil (APK).
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/30 rounded-xl p-3">
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* ===== VISTA PREVIA DE IMÁGENES ===== */}
      {imagenes.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">📸 Imágenes ({imagenes.length})</p>
          <div className="grid grid-cols-3 gap-2">
            {imagenes.map((img, index) => (
              <div key={img.id || index} className="relative group aspect-square">
                <img
                  src={img.url}
                  alt={img.nombre || 'Imagen'}
                  className="w-full h-full object-cover rounded-xl border-2 border-border"
                  loading="lazy"
                />
                <button
                  type="button"
                  onClick={() => onEliminarImagen(img.id || index)}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:scale-110 transition shadow-lg z-10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== VISTA PREVIA DE VIDEOS ===== */}
      {videos.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">🎬 Videos ({videos.length})</p>
          <div className="grid grid-cols-3 gap-2">
            {videos.map((video, index) => (
              <div key={video.id || index} className="relative group aspect-video">
                <video
                  src={video.url}
                  className="w-full h-full object-cover rounded-xl border-2 border-border"
                  controls={false}
                  muted
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center">
                    <span className="text-xl">▶</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onEliminarVideo(video.id || index)}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:scale-110 transition shadow-lg z-10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== BOTONES PARA AGREGAR ===== */}
      {totalMedios < maxImages + maxVideos && (
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={cargando || imagenes.length >= maxImages}
            className="flex-1 min-w-[80px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-primary/30 text-primary font-medium hover:bg-primary/5 hover:border-primary/50 transition disabled:opacity-50 text-xs"
          >
            <ImageIcon className="w-4 h-4" />
            Imagen
          </button>
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            disabled={cargando || videos.length >= maxVideos}
            className="flex-1 min-w-[80px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-primary/30 text-primary font-medium hover:bg-primary/5 hover:border-primary/50 transition disabled:opacity-50 text-xs"
          >
            <Video className="w-4 h-4" />
            Video
          </button>
          <button
            type="button"
            onClick={handleTomarFoto}
            disabled={cargando || imagenes.length >= maxImages}
            className="flex-1 min-w-[80px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-primary/30 text-primary font-medium hover:bg-primary/5 hover:border-primary/50 transition disabled:opacity-50 text-xs"
          >
            <Camera className="w-4 h-4" />
            Cámara
          </button>
        </div>
      )}

      {/* ===== INPUTS OCULTOS ===== */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleSeleccionarArchivos(e, 'imagen')}
        disabled={cargando}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => handleSeleccionarArchivos(e, 'video')}
        disabled={cargando}
      />

      <p className="text-[10px] text-muted-foreground text-center">
        📸 Agrega imágenes y videos sin límite de tamaño
      </p>
    </div>
  );
}