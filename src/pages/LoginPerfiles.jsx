import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Lock, 
  Plus, 
  LogIn, 
  Upload, 
  Download, 
  Eye, 
  EyeOff,
  Key,
  AlertCircle,
  Mail,
  CheckCircle,
  XCircle,
  Send,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  getPerfiles, 
  iniciarSesion, 
  crearPerfil, 
  importarPerfil,
  getPerfilActivo,
  validarCorreo,
  generarCodigoRecuperacion,
  verificarCodigoRecuperacion,
  cambiarPasswordConRecuperacion
} from '@/lib/perfiles';

export default function LoginPerfiles() {
  const navigate = useNavigate();
  const [modo, setModo] = useState('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [materias, setMaterias] = useState([]);
  const [inputMateria, setInputMateria] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('');
  const [archivoImportar, setArchivoImportar] = useState(null);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [usuarioRecuperar, setUsuarioRecuperar] = useState('');
  const [codigo, setCodigo] = useState('');
  const [emailRecuperacion, setEmailRecuperacion] = useState('');
  const [emailValido, setEmailValido] = useState(null);

  // Verificar si ya hay sesión activa (solo al montar el componente)
  useEffect(() => {
    const perfilActivo = getPerfilActivo();
    if (perfilActivo) {
      navigate('/dashboard', { replace: true });
    }
  }, []);

  // Validar correo en tiempo real
  useEffect(() => {
    if (email.length > 0) {
      setEmailValido(validarCorreo(email));
    } else {
      setEmailValido(null);
    }
  }, [email]);

  const perfiles = getPerfiles();

  const mostrarMensaje = (texto, tipo = 'success') => {
    setMensaje(texto);
    setTipoMensaje(tipo);
    setTimeout(() => {
      setMensaje('');
      setTipoMensaje('');
    }, 5000);
  };

  // ===== INICIAR SESIÓN =====
  const handleLogin = (e) => {
    e.preventDefault();
    
    if (!usuarioRecuperar || !password) {
      mostrarMensaje('❌ Ingresa tu usuario y contraseña', 'error');
      return;
    }
    
    const resultado = iniciarSesion(usuarioRecuperar, password);
    
    if (resultado.success) {
      navigate('/dashboard', { replace: true });
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  // ===== REGISTRARSE =====
  const handleRegistro = (e) => {
    e.preventDefault();
    
    if (!nombre.trim()) {
      mostrarMensaje('❌ Ingresa un nombre', 'error');
      return;
    }
    if (!email.trim()) {
      mostrarMensaje('❌ Ingresa un correo electrónico', 'error');
      return;
    }
    if (!validarCorreo(email)) {
      mostrarMensaje('❌ Ingresa un correo electrónico válido', 'error');
      return;
    }
    if (password !== confirmPassword) {
      mostrarMensaje('❌ Las contraseñas no coinciden', 'error');
      return;
    }
    if (password.length < 4) {
      mostrarMensaje('❌ La contraseña debe tener al menos 4 caracteres', 'error');
      return;
    }
    
    const resultado = crearPerfil(nombre, email, password, materias);
    if (resultado.success) {
      mostrarMensaje(`✅ Perfil "${nombre}" creado correctamente.`, 'success');
      
      const loginResultado = iniciarSesion(nombre, password);
      if (loginResultado.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setNombre('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setMaterias([]);
        setModo('login');
        mostrarMensaje('✅ Perfil creado. Inicia sesión con tus credenciales.', 'success');
      }
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  const addMateria = () => {
    const m = inputMateria.trim();
    if (m && !materias.includes(m)) {
      setMaterias([...materias, m]);
      setInputMateria('');
    }
  };

  const removeMateria = (m) => {
    setMaterias(materias.filter(x => x !== m));
  };

  const handleImportar = (e) => {
    e.preventDefault();
    if (!archivoImportar) {
      mostrarMensaje('❌ Selecciona un archivo primero', 'error');
      return;
    }
    if (password.length < 4) {
      mostrarMensaje('❌ La contraseña debe tener al menos 4 caracteres', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const resultado = importarPerfil(event.target.result, password);
      if (resultado.success) {
        mostrarMensaje(`✅ Perfil "${resultado.perfil.nombre}" importado correctamente.`, 'success');
        const loginResultado = iniciarSesion(resultado.perfil.nombre, password);
        if (loginResultado.success) {
          navigate('/dashboard', { replace: true });
        } else {
          setModo('login');
          setPassword('');
          setArchivoImportar(null);
          mostrarMensaje('✅ Perfil importado. Inicia sesión con tus credenciales.', 'success');
        }
      } else {
        mostrarMensaje('❌ ' + resultado.error, 'error');
      }
    };
    reader.readAsText(archivoImportar);
  };

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    if (!emailRecuperacion) {
      mostrarMensaje('❌ Ingresa tu correo electrónico', 'error');
      return;
    }
    if (!validarCorreo(emailRecuperacion)) {
      mostrarMensaje('❌ Ingresa un correo electrónico válido', 'error');
      return;
    }
    
    const resultado = await generarCodigoRecuperacion(emailRecuperacion);
    if (resultado.success) {
      setModo('verificar');
      mostrarMensaje(`✅ Código enviado a ${emailRecuperacion}`, 'success');
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  const handleVerificarCodigo = (e) => {
    e.preventDefault();
    if (!codigo || codigo.length < 6) {
      mostrarMensaje('❌ Ingresa el código de 6 dígitos', 'error');
      return;
    }
    
    const resultado = verificarCodigoRecuperacion(emailRecuperacion, codigo);
    if (resultado.success) {
      setModo('nuevaPassword');
      mostrarMensaje('✅ Código verificado. Ingresa tu nueva contraseña.', 'success');
      setCodigo('');
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  const handleNuevaPassword = (e) => {
    e.preventDefault();
    if (password.length < 4) {
      mostrarMensaje('❌ La contraseña debe tener al menos 4 caracteres', 'error');
      return;
    }
    if (password !== confirmPassword) {
      mostrarMensaje('❌ Las contraseñas no coinciden', 'error');
      return;
    }
    
    const resultado = cambiarPasswordConRecuperacion(emailRecuperacion, password);
    if (resultado.success) {
      mostrarMensaje('✅ Contraseña actualizada correctamente. Ahora inicia sesión.', 'success');
      setModo('login');
      setEmailRecuperacion('');
      setPassword('');
      setConfirmPassword('');
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  const handleReenviarCodigo = async () => {
    const resultado = await generarCodigoRecuperacion(emailRecuperacion);
    if (resultado.success) {
      mostrarMensaje(`✅ Nuevo código enviado a ${emailRecuperacion}`, 'success');
    } else {
      mostrarMensaje('❌ ' + resultado.error, 'error');
    }
  };

  const perfilesGuardados = getPerfiles();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card rounded-2xl border-2 border-border p-6 shadow-lg">

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 text-primary mb-3">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">UNEFA Organizer</h1>
          <p className="text-sm text-muted-foreground">
            {modo === 'login' ? 'Inicia sesión en tu perfil' :
             modo === 'registro' ? 'Crea una nueva cuenta' :
             modo === 'importar' ? 'Importa un perfil desde otro dispositivo' :
             modo === 'recuperar' ? 'Recupera tu contraseña' :
             modo === 'verificar' ? 'Verifica el código de recuperación' :
             'Nueva contraseña'}
          </p>
        </div>

        {mensaje && (
          <div className={cn(
            'p-3 rounded-xl text-sm font-medium mb-4 whitespace-pre-line',
            tipoMensaje === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400' :
            tipoMensaje === 'error' ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-400' :
            'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400'
          )}>
            {mensaje}
          </div>
        )}

        {/* ===== LOGIN ===== */}
        {modo === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <User className="w-3 h-3 inline mr-1" /> Usuario o Correo
              </label>
              <input
                type="text"
                value={usuarioRecuperar}
                onChange={e => setUsuarioRecuperar(e.target.value)}
                placeholder="Tu nombre o correo electrónico"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Contraseña
              </label>
              <div className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition pr-10"
                  required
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

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
            >
              <LogIn className="w-4 h-4" /> Iniciar Sesión
            </button>

            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                onClick={() => setModo('registro')}
                className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:bg-muted/50 transition"
              >
                <Plus className="w-4 h-4" /> Registrarse
              </button>
              <button
                type="button"
                onClick={() => setModo('importar')}
                className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:bg-muted/50 transition"
              >
                <Download className="w-4 h-4" /> Importar
              </button>
              <button
                type="button"
                onClick={() => setModo('recuperar')}
                className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:bg-muted/50 transition"
              >
                <Key className="w-4 h-4" /> Recuperar
              </button>
            </div>
          </form>
        )}

        {/* ===== REGISTRO ===== */}
        {modo === 'registro' && (
          <form onSubmit={handleRegistro} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <User className="w-3 h-3 inline mr-1" /> Nombre de usuario *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                placeholder="Ej: Arianyelina"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Mail className="w-3 h-3 inline mr-1" /> Correo electrónico *
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ejemplo@correo.com"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition pr-10"
                  required
                />
                {emailValido !== null && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {emailValido ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Contraseña *
              </label>
              <div className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition pr-10"
                  required
                  minLength={4}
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
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Confirmar contraseña *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <BookOpen className="w-3 h-3 inline mr-1" /> Materias / Actividades
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMateria}
                  onChange={e => setInputMateria(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addMateria(); } }}
                  placeholder="Ej: Matemáticas, Gimnasio..."
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                />
                <button
                  type="button"
                  onClick={addMateria}
                  className="px-4 py-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {materias.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {materias.map(m => (
                    <span key={m} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary">
                      {m}
                      <button type="button" onClick={() => removeMateria(m)} className="hover:opacity-70">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
            >
              <Plus className="w-4 h-4" /> Crear Cuenta
            </button>

            <button
              type="button"
              onClick={() => setModo('login')}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Ya tengo una cuenta, iniciar sesión
            </button>
          </form>
        )}

        {/* ===== IMPORTAR ===== */}
        {modo === 'importar' && (
          <form onSubmit={handleImportar} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Upload className="w-3 h-3 inline mr-1" /> Archivo de respaldo
              </label>
              <input
                type="file"
                accept=".json"
                onChange={e => setArchivoImportar(e.target.files[0])}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary file:cursor-pointer hover:file:bg-primary/20"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Nueva contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
                minLength={4}
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
            >
              <Download className="w-4 h-4" /> Importar Perfil
            </button>

            <button
              type="button"
              onClick={() => setModo('login')}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Volver al inicio de sesión
            </button>
          </form>
        )}

        {/* ===== RECUPERAR CONTRASEÑA ===== */}
        {modo === 'recuperar' && (
          <form onSubmit={handleSolicitarCodigo} className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800/30 rounded-xl p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-yellow-700 dark:text-yellow-400">
                Ingresa tu correo electrónico. Te enviaremos un código de 6 dígitos para recuperar tu contraseña.
              </p>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Mail className="w-3 h-3 inline mr-1" /> Correo electrónico
              </label>
              <input
                type="email"
                value={emailRecuperacion}
                onChange={e => setEmailRecuperacion(e.target.value)}
                placeholder="ejemplo@correo.com"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
            >
              <Send className="w-4 h-4" /> Enviar Código
            </button>

            <button
              type="button"
              onClick={() => setModo('login')}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Volver al inicio de sesión
            </button>
          </form>
        )}

        {/* ===== VERIFICAR CÓDIGO ===== */}
        {modo === 'verificar' && (
          <form onSubmit={handleVerificarCodigo} className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/30 rounded-xl p-3 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  Ingresa el código de 6 dígitos enviado a:
                </p>
                <p className="text-xs font-bold text-blue-800 dark:text-blue-300">
                  {emailRecuperacion}
                </p>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Key className="w-3 h-3 inline mr-1" /> Código de verificación
              </label>
              <input
                type="text"
                value={codigo}
                onChange={e => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition text-center text-2xl tracking-[1rem] font-mono"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
              >
                <CheckCircle className="w-4 h-4" /> Verificar
              </button>
              <button
                type="button"
                onClick={handleReenviarCodigo}
                className="px-4 py-3 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:bg-muted/50 transition"
              >
                Reenviar
              </button>
            </div>

            <button
              type="button"
              onClick={() => { setModo('recuperar'); setCodigo(''); }}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Volver a solicitar código
            </button>
          </form>
        )}

        {/* ===== NUEVA CONTRASEÑA ===== */}
        {modo === 'nuevaPassword' && (
          <form onSubmit={handleNuevaPassword} className="space-y-4">
            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 rounded-xl p-3 flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Código verificado. Ingresa tu nueva contraseña.
              </p>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Nueva contraseña
              </label>
              <input
                type={mostrarPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
                minLength={4}
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" /> Confirmar nueva contraseña
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/80 transition"
            >
              <Key className="w-4 h-4" /> Actualizar Contraseña
            </button>

            <button
              type="button"
              onClick={() => { setModo('login'); setEmailRecuperacion(''); setPassword(''); setConfirmPassword(''); }}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Volver al inicio de sesión
            </button>
          </form>
        )}

        {/* Perfiles existentes */}
        {perfilesGuardados.length > 0 && modo === 'login' && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Acceso rápido:</p>
            <div className="flex flex-wrap gap-2">
              {perfilesGuardados.map(p => (
                <button
                  key={p.id}
                  onClick={() => setUsuarioRecuperar(p.nombre)}
                  className="px-3 py-1 rounded-full bg-muted border border-border text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition"
                >
                  {p.nombre}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}