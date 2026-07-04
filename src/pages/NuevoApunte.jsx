import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormularioApunte from '@/components/apuntes/FormularioApunte';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getPerfilActivo, getApuntesDelPerfil, guardarApuntesEnPerfil } from '@/lib/perfiles';

export default function NuevoApunte() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const urlParams = new URLSearchParams(window.location.search);
  const materiaInicial = urlParams.get('materia') || '';
  const tareaIdInicial = urlParams.get('tareaId') || '';

  const handleGuardar = async (datos) => {
    setCargando(true);
    setError('');
    
    try {
      // ✅ Validaciones
      if (!datos.titulo || !datos.titulo.trim()) {
        setError('❌ El título es obligatorio');
        setCargando(false);
        return;
      }
      
      if (!datos.materia || !datos.materia.trim()) {
        setError('❌ La materia es obligatoria');
        setCargando(false);
        return;
      }
      
      const perfil = getPerfilActivo();
      if (!perfil) {
        setError('❌ No hay perfil activo');
        setCargando(false);
        return;
      }
      
      console.log('📝 Datos recibidos del formulario:', datos);
      
      // ✅ Asegurar que imágenes y videos se guarden CORRECTAMENTE
      const imagenesGuardar = (datos.imagenes || []).map(img => ({
        id: img.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: img.url || img,
        nombre: img.nombre || 'imagen.jpg',
      }));

      const videosGuardar = (datos.videos || []).map(v => ({
        id: v.id || Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        url: v.url || v,
        nombre: v.nombre || 'video.mp4',
      }));

      console.log('📸 Imágenes a guardar:', imagenesGuardar);
      console.log('🎬 Videos a guardar:', videosGuardar);

      const nuevoApunte = {
        id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        titulo: datos.titulo.trim(),
        materia: datos.materia.trim(),
        contenido: datos.contenido || '',
        etiquetas: datos.etiquetas || [],
        color: datos.color || 'indigo',
        imagenes: imagenesGuardar,
        videos: videosGuardar,
        tareaId: datos.tareaId || tareaIdInicial || '',
        tareaTitulo: datos.tareaTitulo || '',
        createdAt: new Date().toISOString()
      };
      
      console.log('📤 Nuevo apunte completo:', nuevoApunte);
      
      // ✅ Guardar en el perfil
      const apuntesActuales = getApuntesDelPerfil(perfil.id);
      const apuntesActualizados = [...apuntesActuales, nuevoApunte];
      const resultado = guardarApuntesEnPerfil(perfil.id, apuntesActualizados);
      
      if (resultado.success) {
        console.log('✅ Apunte guardado correctamente con', imagenesGuardar.length, 'imágenes');
        if (tareaIdInicial || datos.tareaId) {
          navigate(`/tarea/${tareaIdInicial || datos.tareaId}`, { replace: true });
        } else {
          navigate('/apuntes', { replace: true });
        }
      } else {
        setError('❌ ' + resultado.error);
        setCargando(false);
      }
      
    } catch (error) {
      console.error('❌ Error al crear apunte:', error);
      setError(`❌ Error: ${error.message || 'Intenta de nuevo'}`);
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-28">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition active:scale-95"
            style={{ touchAction: 'manipulation' }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-display font-bold text-foreground">
              {tareaIdInicial ? 'Nuevo Apunte para Tarea' : 'Nuevo Apunte'}
            </h1>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        <FormularioApunte
          apunte={{ 
            materia: materiaInicial,
            tareaId: tareaIdInicial
          }}
          onGuardar={handleGuardar}
          onCancelar={() => navigate(-1)}
          cargando={cargando}
        />
      </div>
    </div>
  );
}