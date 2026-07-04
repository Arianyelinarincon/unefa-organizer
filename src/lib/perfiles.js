// src/lib/perfiles.js
// Sistema completo de perfiles con datos independientes

import { enviarCodigoRecuperacion } from './emailService';

const PERFILES_KEY = 'unefa_perfiles';
const PERFIL_ACTIVO_KEY = 'unefa_perfil_activo';
const CODIGOS_KEY = 'unefa_codigos_recuperacion';

// ===== OBTENER TODOS LOS PERFILES =====
export function getPerfiles() {
  try {
    const raw = localStorage.getItem(PERFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ===== GUARDAR TODOS LOS PERFILES =====
export function savePerfiles(perfiles) {
  localStorage.setItem(PERFILES_KEY, JSON.stringify(perfiles));
}

// ===== VALIDAR CORREO =====
export function validarCorreo(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// ===== OBTENER PERFIL ACTIVO =====
export function getPerfilActivo() {
  try {
    const raw = localStorage.getItem(PERFIL_ACTIVO_KEY);
    if (!raw) {
      console.log('⚠️ No hay perfil activo en localStorage');
      return null;
    }
    const perfil = JSON.parse(raw);
    console.log('✅ Perfil activo obtenido:', perfil);
    
    if (!perfil.id || !perfil.nombre) {
      console.error('❌ Perfil inválido, falta id o nombre:', perfil);
      return null;
    }
    
    return perfil;
  } catch (error) {
    console.error('❌ Error obteniendo perfil activo:', error);
    return null;
  }
}

// ===== OBTENER DATOS COMPLETOS DEL PERFIL ACTIVO =====
export function getDatosPerfilActivo() {
  const perfilActivo = getPerfilActivo();
  if (!perfilActivo) return null;
  
  const perfiles = getPerfiles();
  const perfil = perfiles.find(p => p.id === perfilActivo.id);
  
  if (perfil) {
    perfil.materias = Array.isArray(perfil.materias) ? perfil.materias : [];
    perfil.tareas = Array.isArray(perfil.tareas) ? perfil.tareas : [];
    perfil.apuntes = Array.isArray(perfil.apuntes) ? perfil.apuntes : [];
  }
  
  return perfil || null;
}

// ===== CREAR NUEVO PERFIL =====
export function crearPerfil(nombre, email, password, materias = []) {
  const perfiles = getPerfiles();
  
  if (!nombre.trim()) {
    return { success: false, error: 'El nombre es obligatorio' };
  }
  
  if (!validarCorreo(email)) {
    return { success: false, error: 'Ingresa un correo electrónico válido' };
  }
  
  if (perfiles.find(p => p.nombre.toLowerCase() === nombre.toLowerCase())) {
    return { success: false, error: 'Ya existe un perfil con ese nombre' };
  }
  
  if (perfiles.find(p => p.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'Ya existe un perfil con ese correo electrónico' };
  }
  
  if (password.length < 4) {
    return { success: false, error: 'La contraseña debe tener al menos 4 caracteres' };
  }
  
  const nuevoPerfil = {
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    password: password.trim(),
    materias: Array.isArray(materias) ? materias : [],
    tareas: [],
    apuntes: [],
    tema: 'azul',
    darkMode: false,
    fechaCreacion: new Date().toISOString(),
    ultimoAcceso: new Date().toISOString()
  };
  
  perfiles.push(nuevoPerfil);
  savePerfiles(perfiles);
  
  return { success: true, perfil: nuevoPerfil };
}

// ===== INICIAR SESIÓN =====
export function iniciarSesion(usuario, password) {
  console.log('🔍 iniciarSesion: Buscando perfil...');
  
  const perfiles = getPerfiles();
  console.log('📋 Perfiles guardados:', perfiles);
  
  if (!perfiles || perfiles.length === 0) {
    console.log('❌ No hay perfiles guardados');
    return { success: false, error: 'No hay perfiles disponibles' };
  }
  
  const perfil = perfiles.find(p => 
    (p.nombre.toLowerCase() === usuario.toLowerCase() || 
     p.email.toLowerCase() === usuario.toLowerCase()) && 
    p.password === password
  );
  
  console.log('👤 Perfil encontrado:', perfil);
  
  if (perfil) {
    console.log('✅ Perfil encontrado, guardando...');
    perfil.ultimoAcceso = new Date().toISOString();
    savePerfiles(perfiles);
    localStorage.setItem(PERFIL_ACTIVO_KEY, JSON.stringify(perfil));
    localStorage.setItem('unefa_perfil', JSON.stringify(perfil));
    
    const guardado = localStorage.getItem(PERFIL_ACTIVO_KEY);
    console.log('✅ Perfil guardado en localStorage:', guardado);
    
    return { success: true, perfil };
  }
  
  console.log('❌ Perfil no encontrado');
  return { success: false, error: 'Usuario o contraseña incorrectos' };
}

// ===== CERRAR SESIÓN =====
export function cerrarSesion() {
  localStorage.removeItem(PERFIL_ACTIVO_KEY);
  localStorage.removeItem('unefa_perfil');
  localStorage.removeItem('app_tema');
  localStorage.removeItem('app_darkMode');
}

// ===== ACTUALIZAR DATOS DEL PERFIL =====
export function actualizarDatosPerfil(id, nuevosDatos) {
  const perfiles = getPerfiles();
  const index = perfiles.findIndex(p => p.id === id);
  
  if (index === -1) {
    return { success: false, error: 'Perfil no encontrado' };
  }
  
  perfiles[index] = { ...perfiles[index], ...nuevosDatos };
  savePerfiles(perfiles);
  
  const activo = getPerfilActivo();
  if (activo && activo.id === id) {
    localStorage.setItem(PERFIL_ACTIVO_KEY, JSON.stringify(perfiles[index]));
  }
  
  return { success: true };
}

// ===== ELIMINAR PERFIL =====
export function eliminarPerfil(id) {
  let perfiles = getPerfiles();
  perfiles = perfiles.filter(p => p.id !== id);
  savePerfiles(perfiles);
  
  const activo = getPerfilActivo();
  if (activo && activo.id === id) {
    localStorage.removeItem(PERFIL_ACTIVO_KEY);
  }
}

// ===== EXPORTAR PERFIL =====
export function exportarPerfil(id) {
  const perfiles = getPerfiles();
  const perfil = perfiles.find(p => p.id === id);
  
  if (perfil) {
    const datosExportar = {
      nombre: perfil.nombre,
      email: perfil.email,
      materias: perfil.materias || [],
      tareas: perfil.tareas || [],
      apuntes: perfil.apuntes || [],
      tema: perfil.tema || 'azul',
      darkMode: perfil.darkMode || false,
      fechaCreacion: perfil.fechaCreacion
    };
    return JSON.stringify(datosExportar, null, 2);
  }
  
  return null;
}

// ===== IMPORTAR PERFIL =====
export function importarPerfil(datosJson, nuevaPassword) {
  try {
    const datos = JSON.parse(datosJson);
    const perfiles = getPerfiles();
    
    if (!datos.nombre) {
      return { success: false, error: 'El archivo no contiene un nombre válido' };
    }
    
    if (!datos.email) {
      return { success: false, error: 'El archivo no contiene un correo válido' };
    }
    
    if (perfiles.find(p => p.nombre.toLowerCase() === datos.nombre.toLowerCase())) {
      return { success: false, error: 'Ya existe un perfil con ese nombre' };
    }
    
    if (perfiles.find(p => p.email.toLowerCase() === datos.email.toLowerCase())) {
      return { success: false, error: 'Ya existe un perfil con ese correo' };
    }
    
    if (nuevaPassword.length < 4) {
      return { success: false, error: 'La contraseña debe tener al menos 4 caracteres' };
    }
    
    const nuevoPerfil = {
      id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      nombre: datos.nombre,
      email: datos.email.toLowerCase(),
      password: nuevaPassword.trim(),
      materias: Array.isArray(datos.materias) ? datos.materias : [],
      tareas: Array.isArray(datos.tareas) ? datos.tareas : [],
      apuntes: Array.isArray(datos.apuntes) ? datos.apuntes : [],
      tema: datos.tema || 'azul',
      darkMode: datos.darkMode || false,
      fechaCreacion: datos.fechaCreacion || new Date().toISOString(),
      ultimoAcceso: new Date().toISOString()
    };
    
    perfiles.push(nuevoPerfil);
    savePerfiles(perfiles);
    
    return { success: true, perfil: nuevoPerfil };
  } catch (error) {
    return { success: false, error: 'Error al importar: datos inválidos' };
  }
}

// ============================================================
// ✅ RECUPERACIÓN DE CONTRASEÑA
// ============================================================

// ===== GENERAR CÓDIGO DE RECUPERACIÓN =====
export async function generarCodigoRecuperacion(email) {
  const perfiles = getPerfiles();
  const perfil = perfiles.find(p => p.email.toLowerCase() === email.toLowerCase());
  
  if (!perfil) {
    return { success: false, error: 'No existe un perfil con ese correo' };
  }
  
  const codigo = Math.floor(100000 + Math.random() * 900000).toString();
  
  const codigos = JSON.parse(localStorage.getItem(CODIGOS_KEY) || '{}');
  codigos[email.toLowerCase()] = {
    codigo: codigo,
    expira: Date.now() + 5 * 60 * 1000
  };
  localStorage.setItem(CODIGOS_KEY, JSON.stringify(codigos));
  
  try {
    const resultadoEmail = await enviarCodigoRecuperacion(email, perfil.nombre, codigo);
    
    if (resultadoEmail.success) {
      return { 
        success: true, 
        mensaje: `📧 Se ha enviado un código a ${email}`,
        perfil: perfil
      };
    } else {
      return { 
        success: false, 
        error: '❌ No se pudo enviar el correo. Verifica tu conexión e intenta de nuevo.'
      };
    }
  } catch (error) {
    console.error('❌ Error enviando correo:', error);
    return { 
      success: false, 
      error: '❌ Error al enviar el correo. Intenta de nuevo más tarde.'
    };
  }
}

// ===== VERIFICAR CÓDIGO =====
export function verificarCodigoRecuperacion(email, codigo) {
  const codigos = JSON.parse(localStorage.getItem(CODIGOS_KEY) || '{}');
  const data = codigos[email.toLowerCase()];
  
  if (!data) {
    return { success: false, error: 'No hay un código activo para este correo' };
  }
  
  if (Date.now() > data.expira) {
    delete codigos[email.toLowerCase()];
    localStorage.setItem(CODIGOS_KEY, JSON.stringify(codigos));
    return { success: false, error: 'El código ha expirado. Solicita uno nuevo.' };
  }
  
  if (data.codigo !== codigo) {
    return { success: false, error: 'Código incorrecto' };
  }
  
  delete codigos[email.toLowerCase()];
  localStorage.setItem(CODIGOS_KEY, JSON.stringify(codigos));
  
  return { success: true };
}

// ===== CAMBIAR CONTRASEÑA CON RECUPERACIÓN =====
export function cambiarPasswordConRecuperacion(email, nuevaPassword) {
  if (nuevaPassword.length < 4) {
    return { success: false, error: 'La contraseña debe tener al menos 4 caracteres' };
  }
  
  const perfiles = getPerfiles();
  const index = perfiles.findIndex(p => p.email.toLowerCase() === email.toLowerCase());
  
  if (index === -1) {
    return { success: false, error: 'Perfil no encontrado' };
  }
  
  perfiles[index].password = nuevaPassword;
  savePerfiles(perfiles);
  
  return { success: true };
}

// ===== CAMBIAR CONTRASEÑA (con contraseña actual) =====
export function cambiarPassword(id, passwordActual, nuevaPassword) {
  const perfiles = getPerfiles();
  const index = perfiles.findIndex(p => p.id === id);
  
  if (index === -1) {
    return { success: false, error: 'Perfil no encontrado' };
  }
  
  if (perfiles[index].password !== passwordActual) {
    return { success: false, error: 'Contraseña actual incorrecta' };
  }
  
  if (nuevaPassword.length < 4) {
    return { success: false, error: 'La nueva contraseña debe tener al menos 4 caracteres' };
  }
  
  perfiles[index].password = nuevaPassword;
  savePerfiles(perfiles);
  
  const activo = getPerfilActivo();
  if (activo && activo.id === id) {
    localStorage.setItem(PERFIL_ACTIVO_KEY, JSON.stringify(perfiles[index]));
  }
  
  return { success: true };
}

// ============================================================
// ✅ FUNCIONES PARA TAREAS Y APUNTES
// ============================================================

// ===== GUARDAR TAREAS EN EL PERFIL =====
export function guardarTareasEnPerfil(id, tareas) {
  const perfiles = getPerfiles();
  const index = perfiles.findIndex(p => p.id === id);
  
  if (index === -1) {
    return { success: false, error: 'Perfil no encontrado' };
  }
  
  const tareasConImagenes = tareas.map(t => ({
    ...t,
    imagenes: Array.isArray(t.imagenes) ? t.imagenes : [],
    videos: Array.isArray(t.videos) ? t.videos : []
  }));
  
  perfiles[index].tareas = tareasConImagenes;
  savePerfiles(perfiles);
  
  const activo = getPerfilActivo();
  if (activo && activo.id === id) {
    localStorage.setItem(PERFIL_ACTIVO_KEY, JSON.stringify(perfiles[index]));
  }
  
  console.log('✅ Tareas guardadas en perfil:', perfiles[index].tareas);
  
  return { success: true };
}

// ===== OBTENER TAREAS DEL PERFIL =====
export function getTareasDelPerfil(id) {
  const perfiles = getPerfiles();
  const perfil = perfiles.find(p => p.id === id);
  return perfil?.tareas || [];
}

// ===== GUARDAR APUNTES EN EL PERFIL =====
export function guardarApuntesEnPerfil(id, apuntes) {
  const perfiles = getPerfiles();
  const index = perfiles.findIndex(p => p.id === id);
  
  if (index === -1) {
    return { success: false, error: 'Perfil no encontrado' };
  }
  
  perfiles[index].apuntes = Array.isArray(apuntes) ? apuntes : [];
  savePerfiles(perfiles);
  
  const activo = getPerfilActivo();
  if (activo && activo.id === id) {
    localStorage.setItem(PERFIL_ACTIVO_KEY, JSON.stringify(perfiles[index]));
  }
  
  console.log('✅ Apuntes guardados en perfil:', perfiles[index].apuntes);
  
  return { success: true };
}

// ===== OBTENER APUNTES DEL PERFIL =====
export function getApuntesDelPerfil(id) {
  const perfiles = getPerfiles();
  const perfil = perfiles.find(p => p.id === id);
  return perfil?.apuntes || [];
}

// ============================================================
// ✅ SOLICITAR PERMISOS DE GALERÍA
// ============================================================

export async function solicitarPermisosGaleria() {
  try {
    console.log('📸 Solicitando permisos de galería...');
    
    if ('android' in window) {
      try {
        const { Filesystem, Directory } = await import('@capacitor/filesystem');
        await Filesystem.readdir({
          path: '',
          directory: Directory.Documents
        });
        console.log('✅ Permiso de galería concedido');
      } catch (error) {
        console.log('⚠️ Permiso de galería:', error);
      }
    } else {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.style.display = 'none';
      document.body.appendChild(input);
      input.click();
      setTimeout(() => {
        document.body.removeChild(input);
      }, 100);
      console.log('✅ Permiso de galería solicitado en web');
    }
  } catch (error) {
    console.error('❌ Error solicitando permiso de galería:', error);
  }
}