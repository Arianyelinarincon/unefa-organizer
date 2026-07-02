import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import FormularioTarea from '@/components/tareas/FormularioTarea';
import { ArrowLeft, GraduationCap } from 'lucide-react';

export default function NuevaTarea() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);

  const handleGuardar = async (datos) => {
    setCargando(true);
    try {
      await base44.entities.Tarea.create({ ...datos, completada: false });
      navigate('/tareas');
    } catch (error) {
      console.error('Error al crear tarea:', error);
      alert('Error al crear la tarea. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-28">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-display font-bold text-foreground">Nueva Tarea</h1>
          </div>
        </div>

        <FormularioTarea
          onGuardar={handleGuardar}
          onCancelar={() => navigate(-1)}
          cargando={cargando}
        />
      </div>
    </div>
  );
}