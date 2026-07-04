import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormularioTarea from '@/components/tareas/FormularioTarea';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { getPerfilActivo, getTareasDelPerfil, guardarTareasEnPerfil, guardarApuntesEnPerfil, getApuntesDelPerfil } from '@/lib/perfiles';

export default function NuevaTarea() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleGuardar = async (datos) => {
    setCargando(true);
    setError('');
    
    try {
      if (!datos.titulo || !datos.titulo.trim()) {
        setError('❌ El título es obligatorio');
        setCargando(false);
        return;
      }
      
      if (!datos.materia || !datos.materia.trim()) {
        setError('❌ La categoría es obligatoria');
        setCargando(false);
        return;
      }
      
      const perfil = getPerfilActivo();
      if (!perfil) {
        setError('❌ No hay perfil activo');
        setCargando(false);
        return;
      }
      
      console.log('📝 Creando tarea con datos:', datos);
      
      // ✅ Asegurar que las imágenes se guarden correctamente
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

      const nuevaTarea = {
        id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        titulo: datos.titulo.trim(),
        materia: datos.materia.trim(),
        descripcion: datos.descripcion || '',
        fecha_entrega: datos.fecha_entrega || null,
        dificultad: datos.dificultad || 5,
        tipo: datos.tipo || 'tarea',
        completada: false,
        imagenes: imagenesGuardar,
        videos: videosGuardar,
        createdAt: new Date().toISOString()
      };
      
      console.log('📤 Nueva tarea con imágenes:', nuevaTarea);
      
      // ✅ Guardar tarea
      const tareasActuales = getTareasDelPerfil(perfil.id);
      const tareasActualizadas = [...tareasActuales, nuevaTarea];
      const resultadoTarea = guardarTareasEnPerfil(perfil.id, tareasActualizadas);
      
      if (!resultadoTarea.success) {
        setError('❌ ' + resultadoTarea.error);
        setCargando(false);
        return;
      }
      
      // ✅ Guardar apuntes asociados (si existen)
      if (datos.apuntesAsociados && datos.apuntesAsociados.length > 0) {
        const apuntesActuales = getApuntesDelPerfil(perfil.id);
        const apuntesConTareaId = datos.apuntesAsociados.map(a => ({
          ...a,
          tareaId: nuevaTarea.id,
          tareaTitulo: nuevaTarea.titulo
        }));
        const apuntesActualizados = [...apuntesActuales, ...apuntesConTareaId];
        const resultadoApuntes = guardarApuntesEnPerfil(perfil.id, apuntesActualizados);
        
        if (resultadoApuntes.success) {
          console.log(`✅ ${apuntesConTareaId.length} apuntes guardados correctamente`);
        } else {
          console.warn('⚠️ Apuntes no guardados:', resultadoApuntes.error);
        }
      }
      
      console.log('✅ Tarea guardada correctamente');
      navigate('/tareas', { replace: true });
      
    } catch (error) {
      console.error('❌ Error al crear tarea:', error);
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
            <GraduationCap className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-display font-bold text-foreground">Nueva Tarea</h1>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        <FormularioTarea
          onGuardar={handleGuardar}
          onCancelar={() => navigate(-1)}
          cargando={cargando}
        />
      </div>
    </div>
  );
}