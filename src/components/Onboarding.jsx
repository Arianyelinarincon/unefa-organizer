import { useState } from 'react';
import { GraduationCap, Plus, X, ChevronRight, BookOpen, User } from 'lucide-react';
// ✅ CAMBIADO: ya no usa userProfile
import { crearPerfil, iniciarSesion } from '@/lib/perfiles';
import { cn } from '@/lib/utils';

const MATERIAS_SUGERIDAS = [
  'Matemáticas', 'Física', 'Química', 'Programación', 'Cálculo',
  'Álgebra Lineal', 'Estadística', 'Circuitos', 'Electrónica',
  'Mecánica', 'Termodinámica', 'Inglés', 'Redacción', 'Biología',
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [nombre, setNombre] = useState('');
  const [materias, setMaterias] = useState([]);
  const [input, setInput] = useState('');

  const addMateria = (val) => {
    const m = val.trim();
    if (m && !materias.includes(m)) {
      setMaterias(prev => [...prev, m]);
    }
    setInput('');
  };

  const removeMateria = (m) => setMaterias(prev => prev.filter(x => x !== m));

  // ✅ HANDLEFINISH CORREGIDO
  const handleFinish = () => {
    // Crear perfil con datos temporales (el email se actualizará después)
    const resultado = crearPerfil(
      nombre.trim(), 
      `${nombre.trim().toLowerCase()}@temp.com`, 
      'temp123', 
      materias
    );
    
    if (resultado.success) {
      // Iniciar sesión automáticamente
      const loginResultado = iniciarSesion(nombre.trim(), 'temp123');
      if (loginResultado.success) {
        onComplete();
      } else {
        alert('Error al iniciar sesión. Por favor, intenta de nuevo.');
      }
    } else {
      alert('Error al crear el perfil: ' + resultado.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-primary/10 border-b border-primary/20 px-6 py-5 flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-display font-bold text-lg text-foreground text-center">Bienvenido a UNEFA Académico</h1>
          <p className="text-xs text-muted-foreground text-center">
            Configuremos tu perfil para personalizar la app
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className={cn('w-6 h-1.5 rounded-full transition-all', step >= 1 ? 'bg-primary' : 'bg-border')} />
            <div className={cn('w-6 h-1.5 rounded-full transition-all', step >= 2 ? 'bg-primary' : 'bg-border')} />
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <User className="w-3.5 h-3.5" /> ¿Cómo te llamas?
                </label>
                <input
                  autoFocus
                  type="text"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && nombre.trim()) setStep(2); }}
                  placeholder="Ej: Carlos Pérez"
                  className="w-full px-3 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                />
              </div>
              <button
                disabled={!nombre.trim()}
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 transition"
              >
                Continuar <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-3">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <BookOpen className="w-3.5 h-3.5" /> Agrega tus materias
                </label>

                <div className="flex gap-2">
                  <input
                    autoFocus
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addMateria(input); } }}
                    placeholder="Nombre de la materia..."
                    list="materias-onboarding"
                    className="flex-1 px-3 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                  />
                  <datalist id="materias-onboarding">
                    {MATERIAS_SUGERIDAS.filter(s => !materias.includes(s)).map(s => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    onClick={() => addMateria(input)}
                    disabled={!input.trim()}
                    className="px-3 py-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 disabled:opacity-40 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {MATERIAS_SUGERIDAS.filter(s => !materias.includes(s)).slice(0, 8).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addMateria(s)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-secondary border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition"
                    >
                      + {s}
                    </button>
                  ))}
                </div>

                {materias.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {materias.map(m => (
                      <span
                        key={m}
                        className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium"
                      >
                        {m}
                        <button onClick={() => removeMateria(m)} className="hover:opacity-70 ml-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl border border-border text-muted-foreground text-sm font-medium hover:bg-secondary transition"
                >
                  Atrás
                </button>
                <button
                  disabled={materias.length === 0}
                  onClick={handleFinish}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 transition"
                >
                  ¡Empezar! <GraduationCap className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}