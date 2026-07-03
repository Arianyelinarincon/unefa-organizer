import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  User, 
  BookOpen, 
  LogOut, 
  Plus, 
  X, 
  Save,
  Edit2,
  Upload,
  Download,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  getPerfilActivo, 
  actualizarDatosPerfil,
  cerrarSesion,
  eliminarPerfil,
  exportarPerfil,
  getDatosPerfilActivo
} from '@/lib/perfiles';

const MATERIAS_SUGERIDAS = [
  'Matemáticas', 'Física', 'Química', 'Programación', 'Cálculo',
  'Álgebra Lineal', 'Estadística', 'Circuitos', 'Electrónica',
  'Mecánica', 'Termodinámica', 'Inglés', 'Redacción', 'Biología',
  'Entrenamiento', 'Gimnasio', 'Yoga', 'Meditación', 'Música',
  'Dibujo', 'Pintura', 'Cocina', 'Jardinería', 'Lectura',
];

export default function Perfil() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState(null);
  const [nombre, setNombre] = useState('');
  const [materias, setMaterias] = useState([]);
  const [input, setInput] = useState('');
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Cargar datos del perfil activo
  useEffect(() => {
    const perfilActivo = getPerfilActivo();
    if (!perfilActivo) {
      navigate('/login', { replace: true });
      return;
    }
    
    const datos = getDatosPerfilActivo();
    if (datos) {
      setPerfil(datos);
      setNombre(datos.nombre);
      setMaterias(datos.materias || []);
    } else {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const handleGuardar = () => {
    if (!nombre.trim()) {
      setMensaje('Por favor ingresa tu nombre');
      return;
    }
    setCargando(true);
    const resultado = actualizarDatosPerfil(perfil.id, {
      nombre: nombre.trim(),
      materias: materias
    });
    if (resultado.success) {
      setPerfil({ ...perfil, nombre: nombre.trim(), materias });
      setEditando(false);
      setMensaje('✅ Perfil actualizado correctamente');
    } else {
      setMensaje('❌ ' + resultado.error);
    }
    setCargando(false);
    setTimeout(() => setMensaje(''), 3000);
  };

  const addMateria = (val) => {
    const m = val.trim();
    if (m && !materias.includes(m)) {
      setMaterias([...materias, m]);
    }
    setInput('');
  };

  const removeMateria = (m) => {
    const confirmar = window.confirm(`¿Estás seguro de que quieres eliminar "${m}"?`);
    if (!confirmar) return;
    setMaterias(materias.filter(x => x !== m));
  };

  // ===== CERRAR SESIÓN =====
  const handleCerrarSesion = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      cerrarSesion();
      navigate('/login', { replace: true });
    }
  };

  // ===== ELIMINAR PERFIL =====
  const handleEliminarPerfil = () => {
    if (!perfil) return;
    const confirmar = window.confirm(
      `⚠️ ¿Estás seguro de que quieres eliminar el perfil "${perfil.nombre}"?\n\nSe borrarán TODOS los datos de este perfil (tareas, apuntes, etc.).`
    );
    if (!confirmar) return;
    
    eliminarPerfil(perfil.id);
    navigate('/login', { replace: true });
  };

  // ===== EXPORTAR PERFIL =====
  const handleExportar = () => {
    if (!perfil) return;
    const datos = exportarPerfil(perfil.id);
    if (!datos) {
      setMensaje('❌ No hay datos para exportar');
      return;
    }

    try {
      const blob = new Blob([datos], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `perfil_${perfil.nombre}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMensaje('✅ Perfil exportado correctamente');
    } catch (error) {
      setMensaje('❌ Error al exportar');
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  // ===== ✅ NUEVO: IMPORTAR PERFIL =====
  const handleImportarPerfil = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const datos = JSON.parse(event.target.result);
          
          if (!datos.nombre) {
            setMensaje('❌ El archivo no contiene un nombre válido');
            return;
          }
          
          const perfilesGuardados = JSON.parse(localStorage.getItem('unefa_perfiles') || '[]');
          const existe = perfilesGuardados.find(p => p.nombre.toLowerCase() === datos.nombre.toLowerCase());
          
          if (existe) {
            const confirmar = window.confirm(
              `⚠️ Ya existe un perfil con el nombre "${datos.nombre}".\n\n` +
              `¿Quieres reemplazarlo?\n` +
              `• "Aceptar" → Reemplazar el perfil existente\n` +
              `• "Cancelar" → No hacer nada`
            );
            if (!confirmar) return;
            
            const index = perfilesGuardados.findIndex(p => p.id === existe.id);
            const perfilImportado = {
              ...existe,
              nombre: datos.nombre,
              email: datos.email || existe.email,
              materias: datos.materias || [],
              tema: datos.tema || 'azul',
              darkMode: datos.darkMode || false,
              ultimoAcceso: new Date().toISOString()
            };
            perfilesGuardados[index] = perfilImportado;
            localStorage.setItem('unefa_perfiles', JSON.stringify(perfilesGuardados));
            setMensaje(`✅ Perfil "${datos.nombre}" reemplazado correctamente`);
            
            const activo = JSON.parse(localStorage.getItem('unefa_perfil_activo') || 'null');
            if (activo && activo.id === existe.id) {
              localStorage.setItem('unefa_perfil_activo', JSON.stringify(perfilImportado));
              const datosActualizados = getDatosPerfilActivo();
              if (datosActualizados) {
                setPerfil(datosActualizados);
                setNombre(datosActualizados.nombre);
                setMaterias(datosActualizados.materias || []);
              }
            }
          } else {
            const nuevoPerfil = {
              id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
              nombre: datos.nombre,
              email: datos.email || `${datos.nombre.toLowerCase()}@importado.com`,
              password: 'temp123',
              materias: datos.materias || [],
              tareas: datos.tareas || [],
              apuntes: datos.apuntes || [],
              tema: datos.tema || 'azul',
              darkMode: datos.darkMode || false,
              fechaCreacion: datos.fechaCreacion || new Date().toISOString(),
              ultimoAcceso: new Date().toISOString()
            };
            
            perfilesGuardados.push(nuevoPerfil);
            localStorage.setItem('unefa_perfiles', JSON.stringify(perfilesGuardados));
            setMensaje(`✅ Perfil "${datos.nombre}" importado correctamente`);
            
            const cambiar = window.confirm(
              `✅ Perfil "${datos.nombre}" importado correctamente.\n\n` +
              `¿Quieres cambiar a este perfil ahora?`
            );
            if (cambiar) {
              localStorage.setItem('unefa_perfil_activo', JSON.stringify(nuevoPerfil));
              window.location.reload();
            }
          }
        } catch (error) {
          setMensaje('❌ Error al importar: el archivo no es válido');
          console.error('Error importando perfil:', error);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // Si no hay perfil, mostrar loading
  if (!perfil) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-foreground mt-2">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  const materiaCount = materias.length;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-5 py-6 space-y-6 max-w-lg mx-auto pb-28">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full border-2 border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Mi Perfil</h1>
            </div>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">
            {perfil.nombre}
          </div>
        </div>

        {mensaje && (
          <div className={cn(
            'p-3 rounded-xl text-sm font-medium',
            mensaje.includes('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400' : 
            mensaje.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-400' :
            'bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/30 dark:text-orange-400'
          )}>
            {mensaje}
          </div>
        )}

        {/* Nombre */}
        <div className="bg-card rounded-2xl border-2 border-border p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Nombre
            </label>
            {!editando && (
              <button
                onClick={() => setEditando(true)}
                className="text-xs font-medium text-primary hover:text-primary/80 flex items-center gap-1 transition"
              >
                <Edit2 className="w-3 h-3" /> Editar
              </button>
            )}
          </div>
          {editando ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                placeholder="Tu nombre completo"
                className="flex-1 px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                autoFocus
              />
              <button
                onClick={handleGuardar}
                disabled={cargando}
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/80 transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setEditando(false); setNombre(perfil.nombre); }}
                className="px-4 py-2.5 rounded-xl border-2 border-border text-muted-foreground hover:bg-muted transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <p className="text-lg font-semibold text-foreground">{nombre}</p>
          )}
        </div>

        {/* Materias */}
        <div className="bg-card rounded-2xl border-2 border-border p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <BookOpen className="w-3 h-3 inline mr-1" />
              Materias / Actividades ({materiaCount})
            </label>
            <span className="text-[10px] text-muted-foreground">
              Aparecen en el filtro de tareas
            </span>
          </div>

          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addMateria(input); } }}
              placeholder="Ej: Matemáticas, Gimnasio, Yoga..."
              list="materias-list"
              className="flex-1 px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
            />
            <datalist id="materias-list">
              {MATERIAS_SUGERIDAS.filter(s => !materias.includes(s)).map(s => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <button
              onClick={() => addMateria(input)}
              disabled={!input.trim() || cargando}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/80 transition disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {MATERIAS_SUGERIDAS.filter(s => !materias.includes(s)).slice(0, 6).map(s => (
              <button
                key={s}
                onClick={() => addMateria(s)}
                className="text-[10px] px-2.5 py-1 rounded-full bg-muted border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition"
              >
                + {s}
              </button>
            ))}
          </div>

          {materias.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">Aún no tienes materias o actividades agregadas</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {materias.map(m => (
                <span
                  key={m}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium"
                >
                  {m}
                  <button 
                    onClick={() => removeMateria(m)} 
                    disabled={cargando}
                    className="hover:opacity-70 ml-1 transition disabled:opacity-50"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

       {/* ===== BOTONES DE ACCIÓN ===== */}
<div className="space-y-3">
  {/* Cerrar Sesión */}
  <button
    onClick={handleCerrarSesion}
    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-red-200/50 bg-red-50/50 text-red-600 font-semibold text-sm hover:bg-red-100/50 hover:border-red-300/50 transition active:scale-95 dark:bg-red-950/20 dark:border-red-800/30 dark:text-red-400 dark:hover:bg-red-950/30"
  >
    <LogOut className="w-4 h-4" />
    Cerrar Sesión
  </button>

  {/* ✅ IMPORTAR - ICONO DOWNLOAD */}
  <button
    onClick={handleImportarPerfil}
    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-green-500/30 bg-green-500/10 text-green-600 font-semibold text-sm hover:bg-green-500/20 transition active:scale-95 dark:text-green-400 dark:hover:bg-green-500/20"
  >
    <Download className="w-4 h-4" />
    Importar Perfil (Respaldo)
  </button>

  {/* ✅ EXPORTAR - ICONO UPLOAD */}
  <button
    onClick={handleExportar}
    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-primary/30 bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition active:scale-95"
  >
    <Upload className="w-4 h-4" />
    Exportar Perfil (Respaldo)
  </button>

  {/* Eliminar Perfil */}
  <button
    onClick={handleEliminarPerfil}
    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-red-500/30 bg-red-500/10 text-red-500 font-semibold text-sm hover:bg-red-500/20 transition active:scale-95"
  >
    <Trash2 className="w-4 h-4" />
    Eliminar Perfil
  </button>
</div>

        <p className="text-xs text-muted-foreground text-center">
          Puedes usar esta app para tareas académicas, actividades extracurriculares, entrenamiento, o cualquier cosa que necesites organizar.
        </p>
      </div>
    </div>
  );
}