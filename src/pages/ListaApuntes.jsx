import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TarjetaApunte from '@/components/apuntes/TarjetaApunte';
import { BookOpen, Search, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPerfilActivo, getApuntesDelPerfil } from '@/lib/perfiles';

export default function ListaApuntes() {
  const [apuntes, setApuntes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [materiaFiltro, setMateriaFiltro] = useState('todas');
  const [perfilId, setPerfilId] = useState(null);

  useEffect(() => {
    const perfil = getPerfilActivo();
    if (perfil) {
      setPerfilId(perfil.id);
      cargarApuntes(perfil.id);
    } else {
      setCargando(false);
    }
  }, []);

  const cargarApuntes = (id) => {
    const idPerfil = id || perfilId;
    if (!idPerfil) return;
    
    setCargando(true);
    try {
      const apuntesGuardados = getApuntesDelPerfil(idPerfil);
      console.log('📋 Apuntes cargados:', apuntesGuardados);
      setApuntes(Array.isArray(apuntesGuardados) ? apuntesGuardados : []);
    } catch (error) {
      console.error('❌ Error cargando apuntes:', error);
      setApuntes([]);
    }
    setCargando(false);
  };

  const apuntesArray = Array.isArray(apuntes) ? apuntes : [];
  
  const materiasSet = new Set();
  apuntesArray.forEach(a => {
    if (a && a.materia) {
      materiasSet.add(a.materia);
    }
  });
  const materias = ['todas', ...materiasSet];

  const apuntesFiltrados = (() => {
    if (!Array.isArray(apuntesArray) || apuntesArray.length === 0) {
      return [];
    }
    
    try {
      return apuntesArray.filter(a => {
        if (!a) return false;
        const matchMateria = materiaFiltro === 'todas' || a.materia === materiaFiltro;
        const matchBusqueda = !busqueda.trim() ||
          a.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
          a.materia?.toLowerCase().includes(busqueda.toLowerCase()) ||
          (a.etiquetas && Array.isArray(a.etiquetas) && a.etiquetas.some(t => t.toLowerCase().includes(busqueda.toLowerCase())));
        return matchMateria && matchBusqueda;
      });
    } catch (error) {
      console.error('❌ Error filtrando apuntes:', error);
      return [];
    }
  })();

  const agrupados = apuntesFiltrados.reduce((acc, apunte) => {
    const m = apunte.materia || 'Sin materia';
    if (!acc[m]) acc[m] = [];
    acc[m].push(apunte);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto pb-28">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-display font-bold text-foreground">Apuntes</h1>
          </div>
          <Link
            to="/nuevo-apunte"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/30 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Nuevo
          </Link>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar apuntes, materias, etiquetas..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          />
        </div>

        {materias.length > 2 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {materias.map(m => (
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
                {m === 'todas' ? 'Todas las materias' : m}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1 apuntes-scroll">
          {cargando ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-xl bg-card border border-border h-24 animate-pulse" />
              ))}
            </div>
          ) : apuntesFiltrados.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground">Sin apuntes</p>
              <p className="text-xs text-muted-foreground mt-1">
                {busqueda ? 'No hay resultados' : 'Crea tu primer apunte'}
              </p>
              {!busqueda && (
                <Link
                  to="/nuevo-apunte"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary/20 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/30 transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Crear apunte
                </Link>
              )}
            </div>
          ) : materiaFiltro !== 'todas' ? (
            <div className="space-y-3">
              {apuntesFiltrados.map(a => (
                <TarjetaApunte key={a.id} apunte={a} />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(agrupados).map(([materia, lista]) => (
                <div key={materia} className="space-y-2">
                  <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                    <span>{materia}</span>
                    <span className="text-primary">({lista.length})</span>
                  </h2>
                  <div className="space-y-2">
                    {lista.map(a => (
                      <TarjetaApunte key={a.id} apunte={a} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}