import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import FormularioApunte from '@/components/apuntes/FormularioApunte';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function NuevoApunte() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);

  // Leer materia pre-cargada de la URL si viene de detalle de tarea
  const urlParams = new URLSearchParams(window.location.search);
  const materiaInicial = urlParams.get('materia') || '';

  const handleGuardar = async (datos) => {
    setCargando(true);
    await base44.entities.Apunte.create(datos);
    navigate('/apuntes');
  };

  return (
    <div className="px-4 py-6 space-y-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-display font-bold">Nuevo Apunte</h1>
        </div>
      </div>

      <FormularioApunte
        apunte={materiaInicial ? { materia: materiaInicial } : null}
        onGuardar={handleGuardar}
        onCancelar={() => navigate(-1)}
        cargando={cargando}
      />
    </div>
  );
}