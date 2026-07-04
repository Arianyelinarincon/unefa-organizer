import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { calcularPrioridad, ordenarPorPrioridad } from '@/lib/sistemaExperto';
import TarjetaTarea from '@/components/tareas/TarjetaTarea';
import { GraduationCap, Search, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPerfilActivo, getTareasDelPerfil, guardarTareasEnPerfil } from '@/lib/perfiles';

const FILTROS = [
  { value: 'todos', label: 'Todos' },
  { value: 'rojo', label: '🔴 Críticas' },
  { value: 'naranja', label: '🟠 Moderadas' },
  { value: 'verde', label: '🟢 Controladas' },
  { value: 'completadas', label: '✅ Completadas' },
];

export default function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [materiaFiltro, setMateriaFiltro] = useState('todas');
  const [materiasDelPerfil, setMateriasDelPerfil] = useState([]);
  const [perfilId, setPerfilId] = useState(null);
  
  useEffect(() => {
  const perfil = getPerfilActivo();
  if (perfil) {
    setPerfilId(perfil.id);
    setMateriasDelPerfil(Array.isArray(perfil.materias) ? perfil.materias : []);
    cargarTareas(perfil.id);
  } else {
    setCargando(false);
  }
}, []);

  const cargarTareas = (id) => {
    const idPerfil = id || perfilId;
    if (!idPerfil) return;
    
    setCargando(true);
    try {
      const tareasGuardadas = getTareasDelPerfil(idPerfil);
      console.log('📋 Tareas cargadas:', tareasGuardadas);
      setTareas(Array.isArray(tareasGuardadas) ? tareasGuardadas : []);
    } catch (error) {
      console.error('❌ Error cargando tareas:', error);
      setTareas([]);
    }
    setCargando(false);
  };

  const handleToggleCompletada = (tarea) => {
    if (!perfilId) return;
    
    const tareaActualizada = { ...tarea, completada: !tarea.completada };
    const tareasActualizadas = tareas.map(t => 
      t.id === tarea.id ? tareaActualizada : t
    );
    
    setTareas(tareasActualizadas);
    guardarTareasEnPerfil(perfilId, tareasActualizadas);
  };

  const materiasArray = Array.isArray(materiasDelPerfil) ? materiasDelPerfil : [];
  const materiasFiltroLista = ['todas', ...materiasArray];

  const tareasArray = Array.isArray(tareas) ? tareas : [];
  
  const tareasFiltradas = (() => {
    if (!Array.isArray(tareasArray) || tareasArray.length === 0) {
      return [];
    }
    
    let resultado = tareasArray;

    try {
      if (filtro === 'completadas') {
        resultado = resultado.filter(t => t && t.completada === true);
      } else if (filtro !== 'todos') {
        resultado = resultado.filter(t => t && !t.completada && calcularPrioridad(t).prioridad === filtro);
      } else {
        resultado = resultado.filter(t => t && !t.completada);
      }
    } catch (error) {
      console.error('❌ Error filtrando por prioridad:', error);
      return [];
    }

    if (materiaFiltro !== 'todas') {
      resultado = resultado.filter(t => t && t.materia === materiaFiltro);
    }

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      resultado = resultado.filter(t =>
        t && (t.titulo?.toLowerCase().includes(q) || t.materia?.toLowerCase().includes(q))
      );
    }

    if (filtro !== 'completadas') {
      if (!Array.isArray(resultado) || resultado.length === 0) {
        return [];
      }
      try {
        return ordenarPorPrioridad(resultado);
      } catch (error) {
        console.error('❌ Error ordenando tareas:', error);
        return resultado;
      }
    }
    
    return Array.isArray(resultado) ? resultado : [];
  })();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-28">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-display font-bold text-foreground">Tareas</h1>
          </div>
          <Link
            to="/nueva-tarea"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/30 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Nueva
          </Link>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar tareas o materias..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          />
        </div>

        {materiasFiltroLista.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {materiasFiltroLista.map(m => (
              <button
                key={m}
                onClick={() => setMateriaFiltro(m)}
                className={cn(
                  'flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all whitespace-nowrap',
                  materiaFiltro === m
                    ? 'bg-primary/20 border-primary/50 text-primary'
                    : 'bg-card border-border text-muted-foreground hover:border-primary/30'
                )}
              >
                {m === 'todas' ? '📋 Todas' : m}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTROS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFiltro(value)}
              className={cn(
                'flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all whitespace-nowrap',
                filtro === value
                  ? 'bg-primary/20 border-primary/50 text-primary'
                  : 'bg-card border-border text-muted-foreground hover:border-primary/30'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          {tareasFiltradas.length} tarea{tareasFiltradas.length !== 1 ? 's' : ''}
        </p>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scroll-sutil">
          {cargando ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="rounded-xl bg-card border border-border h-24 animate-pulse" />
              ))}
            </div>
          ) : tareasFiltradas.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <GraduationCap className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground">Sin tareas</p>
              <p className="text-xs text-muted-foreground mt-1">
                {busqueda ? 'No hay resultados para tu búsqueda' : 'Agrega tu primera tarea'}
              </p>
              {!busqueda && (
                <Link
                  to="/nueva-tarea"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary/20 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/30 transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Agregar tarea
                </Link>
              )}
            </div>
          ) : (
            tareasFiltradas.map(tarea => (
              <TarjetaTarea
                key={tarea.id}
                tarea={tarea}
                onToggleCompletada={handleToggleCompletada}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}