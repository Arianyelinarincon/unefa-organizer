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
  Trash2,
  Mail,
  Lock,
  Settings,
  Eye,
  EyeOff,
  Key
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  getPerfilActivo, 
  actualizarDatosPerfil,
  cerrarSesion,
  eliminarPerfil,
  exportarPerfil,
  getDatosPerfilActivo,
  cambiarPassword,
  generarCodigoRecuperacion,
  verificarCodigoRecuperacion,
  cambiarPasswordConRecuperacion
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

  // ===== ESTADOS PARA CONFIGURACIÓN =====
  const [mostrarConfiguracion, setMostrarConfiguracion] = useState(false);
  const [mostrarCambioPassword, setMostrarCambioPassword] = useState(false);
  const [passwordActual, setPasswordActual] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarNuevaPassword, setConfirmarNuevaPassword] = useState('');
  const [mensajePassword, setMensajePassword] = useState('');
  const [cargandoPassword, setCargandoPassword] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // ===== ESTADOS PARA RECUPERACIÓN =====
  const [modoRecuperacion, setModoRecuperacion] = useState('solicitar');
  const [codigoRecuperacion, setCodigoRecuperacion] = useState('');
  const [emailRecuperacion, setEmailRecuperacion] = useState('');
  const [nuevaPasswordRecuperacion, setNuevaPasswordRecuperacion] = useState('');
  const [confirmarPasswordRecuperacion, setConfirmarPasswordRecuperacion] = useState('');
  const [mensajeRecuperacion, setMensajeRecuperacion] = useState('');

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
      setEmailRecuperacion(datos.email || '');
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
      const nuevasMaterias = [...materias, m];
      setMaterias(nuevasMaterias);
      
      if (perfil) {
        const resultado = actualizarDatosPerfil(perfil.id, {
          materias: nuevasMaterias
        });
        if (resultado.success) {
          setPerfil({ ...perfil, materias: nuevasMaterias });
          setMensaje('✅ Materia agregada correctamente');
        } else {
          setMensaje('❌ ' + resultado.error);
          setMaterias(materias);
        }
        setTimeout(() => setMensaje(''), 3000);
      }
    }
    setInput('');
  };

  const removeMateria = (m) => {
    const confirmar = window.confirm(`¿Estás seguro de que quieres eliminar "${m}"?`);
    if (!confirmar) return;
    
    const nuevasMaterias = materias.filter(x => x !== m);
    setMaterias(nuevasMaterias);
    
    if (perfil) {
      const resultado = actualizarDatosPerfil(perfil.id, {
        materias: nuevasMaterias
      });
      if (resultado.success) {
        setPerfil({ ...perfil, materias: nuevasMaterias });
        setMensaje('✅ Materia eliminada correctamente');
      } else {
        setMensaje('❌ ' + resultado.error);
        setMaterias(materias);
      }
      setTimeout(() => setMensaje(''), 3000);
    }
  };

  const handleCerrarSesion = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      cerrarSesion();
      navigate('/login', { replace: true });
    }
  };

  const handleEliminarPerfil = () => {
    if (!perfil) return;
    const confirmar = window.confirm(
      `⚠️ ¿Estás seguro de que quieres eliminar el perfil "${perfil.nombre}"?\n\nSe borrarán TODOS los datos de este perfil (tareas, apuntes, etc.).`
    );
    if (!confirmar) return;
    
    eliminarPerfil(perfil.id);
    navigate('/login', { replace: true });
  };

  // ===== EXPORTAR PERFIL (CORREGIDO PARA ANDROID) =====
  const handleExportar = async () => {
    if (!perfil) {
      setMensaje('❌ No hay perfil para exportar');
      return;
    }
    
    const datos = exportarPerfil(perfil.id);
    if (!datos) {
      setMensaje('❌ No hay datos para exportar');
      return;
    }

    try {
      const fileName = `perfil_${perfil.nombre}_${new Date().toISOString().split('T')[0]}.json`;
      const blob = new Blob([datos], { type: 'application/json;charset=utf-8' });
      
      const isAndroid = /android/i.test(navigator.userAgent);
      
      if (isAndroid) {
        // ✅ PRIMERO: Usar Capacitor Filesystem
        try {
          const { Filesystem, Directory } = await import('@capacitor/filesystem');
          
          await Filesystem.writeFile({
            path: fileName,
            data: datos,
            directory: Directory.Downloads,
            recursive: true
          });
          
          setMensaje(`✅ Perfil guardado en: Descargas/${fileName}`);
          setTimeout(() => setMensaje(''), 5000);
          
          alert(
            `✅ Perfil exportado correctamente\n\n` +
            `📁 Ubicación: Carpeta de Descargas\n` +
            `📄 Archivo: ${fileName}\n\n` +
            `📍 Puedes encontrarlo en el administrador de archivos de tu teléfono.`
          );
          return;
        } catch (capError) {
          console.warn('⚠️ Filesystem no disponible:', capError);
        }
        
        // ✅ SEGUNDO: Usar FileSaver (fallback)
        try {
          const { saveAs } = await import('file-saver');
          saveAs(blob, fileName);
          
          setMensaje(`✅ Perfil exportado correctamente`);
          setTimeout(() => setMensaje(''), 3000);
          
          alert(
            `✅ Perfil exportado correctamente\n\n` +
            `📁 Revisa la carpeta de Descargas.\n` +
            `📄 Archivo: ${fileName}`
          );
          return;
        } catch (fsError) {
          console.warn('⚠️ FileSaver no disponible:', fsError);
        }
      }
      
      // ✅ WEB Y FALLBACK FINAL
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.style.position = 'fixed';
      link.style.opacity = '0';
      document.body.appendChild(link);
      link.click();
      
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      }, 100);
      
      setMensaje(`✅ Perfil exportado correctamente`);
      setTimeout(() => setMensaje(''), 3000);
      
      alert(
        `✅ Perfil exportado correctamente\n\n` +
        `📁 Ubicación: Carpeta de Descargas\n` +
        `📄 Archivo: ${fileName}`
      );
      
    } catch (error) {
      console.error('❌ Error al exportar:', error);
      setMensaje('❌ Error al exportar: ' + error.message);
      setTimeout(() => setMensaje(''), 3000);
    }
  };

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

  // ===== CAMBIAR CONTRASEÑA =====
  const handleCambiarPassword = () => {
    if (nuevaPassword.length < 4) {
      setMensajePassword('❌ La contraseña debe tener al menos 4 caracteres');
      return;
    }
    if (nuevaPassword !== confirmarNuevaPassword) {
      setMensajePassword('❌ Las contraseñas no coinciden');
      return;
    }
    
    setCargandoPassword(true);
    const resultado = cambiarPassword(perfil.id, passwordActual, nuevaPassword);
    if (resultado.success) {
      setMensajePassword('✅ Contraseña actualizada correctamente');
      setPasswordActual('');
      setNuevaPassword('');
      setConfirmarNuevaPassword('');
      setMostrarCambioPassword(false);
      setTimeout(() => setMensajePassword(''), 3000);
    } else {
      setMensajePassword('❌ ' + resultado.error);
    }
    setCargandoPassword(false);
  };

  // ===== RECUPERACIÓN DE CONTRASEÑA =====
  const handleSolicitarCodigo = async () => {
    if (!emailRecuperacion) {
      setMensajeRecuperacion('❌ Ingresa tu correo electrónico');
      return;
    }
    
    setMensajeRecuperacion('⏳ Enviando código...');
    const resultado = await generarCodigoRecuperacion(emailRecuperacion);
    if (resultado.success) {
      setModoRecuperacion('verificar');
      setMensajeRecuperacion('✅ Código enviado a tu correo');
    } else {
      setMensajeRecuperacion('❌ ' + resultado.error);
    }
  };

  const handleVerificarCodigo = () => {
    if (!codigoRecuperacion || codigoRecuperacion.length < 6) {
      setMensajeRecuperacion('❌ Ingresa el código de 6 dígitos');
      return;
    }
    
    const resultado = verificarCodigoRecuperacion(emailRecuperacion, codigoRecuperacion);
    if (resultado.success) {
      setModoRecuperacion('nueva');
      setMensajeRecuperacion('✅ Código verificado. Ingresa tu nueva contraseña.');
      setCodigoRecuperacion('');
    } else {
      setMensajeRecuperacion('❌ ' + resultado.error);
    }
  };

  const handleNuevaPasswordRecuperacion = () => {
    if (nuevaPasswordRecuperacion.length < 4) {
      setMensajeRecuperacion('❌ La contraseña debe tener al menos 4 caracteres');
      return;
    }
    if (nuevaPasswordRecuperacion !== confirmarPasswordRecuperacion) {
      setMensajeRecuperacion('❌ Las contraseñas no coinciden');
      return;
    }
    
    const resultado = cambiarPasswordConRecuperacion(emailRecuperacion, nuevaPasswordRecuperacion);
    if (resultado.success) {
      setMensajeRecuperacion('✅ Contraseña actualizada correctamente');
      setTimeout(() => {
        setMostrarConfiguracion(false);
        setModoRecuperacion('solicitar');
        setMensajeRecuperacion('');
        setNuevaPasswordRecuperacion('');
        setConfirmarPasswordRecuperacion('');
      }, 2000);
    } else {
      setMensajeRecuperacion('❌ ' + resultado.error);
    }
  };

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
        
        {/* Header con engranaje */}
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
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMostrarConfiguracion(!mostrarConfiguracion)}
              className="w-10 h-10 rounded-full border-2 border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition"
              title="Configuración"
            >
              <Settings className="w-5 h-5" />
            </button>
            <div className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">
              {perfil.nombre}
            </div>
          </div>
        </div>

        {/* Modal de configuración */}
        {mostrarConfiguracion && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-card rounded-2xl border-2 border-border p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  Configuración
                </h2>
                <button
                  onClick={() => {
                    setMostrarConfiguracion(false);
                    setModoRecuperacion('solicitar');
                    setMensajeRecuperacion('');
                  }}
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Correo electrónico */}
              <div className="bg-card rounded-xl border-2 border-border p-4 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-primary" />
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Correo electrónico
                  </label>
                </div>
                <p className="text-sm text-foreground font-medium">{perfil.email || 'No registrado'}</p>
              </div>

              {/* Cambiar contraseña */}
              <div className="bg-card rounded-xl border-2 border-border p-4 mb-4">
                <button
                  onClick={() => setMostrarCambioPassword(!mostrarCambioPassword)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">Cambiar contraseña</span>
                  </div>
                  <span className="text-muted-foreground">{mostrarCambioPassword ? '▲' : '▼'}</span>
                </button>

                {mostrarCambioPassword && (
                  <div className="mt-3 space-y-3">
                    {mensajePassword && (
                      <div className={cn(
                        'p-2 rounded-lg text-xs font-medium',
                        mensajePassword.includes('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                        mensajePassword.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      )}>
                        {mensajePassword}
                      </div>
                    )}
                    
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Contraseña actual</label>
                      <div className="relative">
                        <input
                          type={mostrarPassword ? 'text' : 'password'}
                          value={passwordActual}
                          onChange={e => setPasswordActual(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarPassword(!mostrarPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                        >
                          {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Nueva contraseña</label>
                      <input
                        type="password"
                        value={nuevaPassword}
                        onChange={e => setNuevaPassword(e.target.value)}
                        placeholder="Mínimo 4 caracteres"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Confirmar nueva contraseña</label>
                      <input
                        type="password"
                        value={confirmarNuevaPassword}
                        onChange={e => setConfirmarNuevaPassword(e.target.value)}
                        placeholder="Repite la contraseña"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                      />
                    </div>
                    
                    <button
                      onClick={handleCambiarPassword}
                      disabled={cargandoPassword}
                      className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/80 transition disabled:opacity-50 active:scale-95"
                    >
                      {cargandoPassword ? 'Actualizando...' : 'Actualizar contraseña'}
                    </button>
                  </div>
                )}
              </div>

              {/* Recuperar contraseña */}
              <div className="bg-card rounded-xl border-2 border-border p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Key className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">Recuperar contraseña</span>
                </div>

                {mensajeRecuperacion && (
                  <div className={cn(
                    'p-2 rounded-lg text-xs font-medium mb-3',
                    mensajeRecuperacion.includes('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                    mensajeRecuperacion.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200' :
                    mensajeRecuperacion.includes('⏳') ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    'bg-yellow-50 text-yellow-700 border border-yellow-200'
                  )}>
                    {mensajeRecuperacion}
                  </div>
                )}

                {modoRecuperacion === 'solicitar' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Correo electrónico</label>
                      <input
                        type="email"
                        value={emailRecuperacion}
                        onChange={e => setEmailRecuperacion(e.target.value)}
                        placeholder="tu@correo.com"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                      />
                    </div>
                    <button
                      onClick={handleSolicitarCodigo}
                      className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/80 transition active:scale-95"
                    >
                      Enviar código de recuperación
                    </button>
                  </div>
                )}

                {modoRecuperacion === 'verificar' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Código de verificación</label>
                      <input
                        type="text"
                        value={codigoRecuperacion}
                        onChange={e => setCodigoRecuperacion(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        maxLength={6}
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition text-center text-xl tracking-[0.5rem] font-mono"
                      />
                    </div>
                    <button
                      onClick={handleVerificarCodigo}
                      className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/80 transition active:scale-95"
                    >
                      Verificar código
                    </button>
                    <button
                      onClick={() => setModoRecuperacion('solicitar')}
                      className="w-full text-xs text-muted-foreground hover:text-primary transition"
                    >
                      ← Volver a solicitar código
                    </button>
                  </div>
                )}

                {modoRecuperacion === 'nueva' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Nueva contraseña</label>
                      <input
                        type="password"
                        value={nuevaPasswordRecuperacion}
                        onChange={e => setNuevaPasswordRecuperacion(e.target.value)}
                        placeholder="Mínimo 4 caracteres"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Confirmar contraseña</label>
                      <input
                        type="password"
                        value={confirmarPasswordRecuperacion}
                        onChange={e => setConfirmarPasswordRecuperacion(e.target.value)}
                        placeholder="Repite la contraseña"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                      />
                    </div>
                    <button
                      onClick={handleNuevaPasswordRecuperacion}
                      className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/80 transition active:scale-95"
                    >
                      Actualizar contraseña
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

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

        {/* ✅ BOTÓN PARA PROBAR NOTIFICACIONES */}
        <button
          onClick={() => {
            if ('Notification' in window) {
              Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                  new Notification('🔔 Uorganizer', {
                    body: '✅ ¡Notificación de prueba! La app funciona correctamente.',
                    icon: '/unefaorganizer.png',
                    vibrate: [200, 100, 200],
                    requireInteraction: true
                  });
                  
                  if (navigator.vibrate) {
                    navigator.vibrate([200, 100, 200]);
                  }
                  
                  alert('✅ Notificación enviada. Revisa tu bandeja de notificaciones.');
                } else {
                  alert('❌ Permiso de notificaciones denegado. Actívalo en ajustes del teléfono.');
                }
              });
            } else {
              alert('❌ Tu navegador/dispositivo no soporta notificaciones.');
            }
          }}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-yellow-500/30 bg-yellow-500/10 text-yellow-600 font-semibold text-sm hover:bg-yellow-500/20 transition active:scale-95 dark:text-yellow-400 dark:hover:bg-yellow-500/20"
        >
          <span className="text-lg">🔔</span>
          Probar Notificación
        </button>

        {/* Botones de acción */}
        <div className="space-y-3">
          <button
            onClick={handleCerrarSesion}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-red-200/50 bg-red-50/50 text-red-600 font-semibold text-sm hover:bg-red-100/50 hover:border-red-300/50 transition active:scale-95 dark:bg-red-950/20 dark:border-red-800/30 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>

          <button
            onClick={handleImportarPerfil}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-green-500/30 bg-green-500/10 text-green-600 font-semibold text-sm hover:bg-green-500/20 transition active:scale-95 dark:text-green-400 dark:hover:bg-green-500/20"
          >
            <Download className="w-4 h-4" />
            Importar Perfil (Respaldo)
          </button>

          <button
            onClick={handleExportar}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-primary/30 bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition active:scale-95"
          >
            <Upload className="w-4 h-4" />
            Exportar Perfil (Respaldo)
          </button>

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