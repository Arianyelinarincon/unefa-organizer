/**
 * Gestión del perfil local del usuario (nombre + materias personalizadas).
 * Se guarda en localStorage.
 */

const KEY = 'unefa_perfil';

export function getPerfil() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function savePerfil(perfil) {
  localStorage.setItem(KEY, JSON.stringify(perfil));
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('perfilActualizado', { detail: perfil }));
}

export function getMaterias() {
  const perfil = getPerfil();
  return perfil?.materias || [];
}

export function isOnboardingDone() {
  const perfil = getPerfil();
  if (!perfil) return false;
  return !!(perfil.nombre?.trim() && perfil.materias?.length > 0);
}

export function limpiarPerfil() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('perfilActualizado', { detail: null }));
}

// ===== IMPORTAR PERFIL =====
export function importarPerfil(datosJson) {
  try {
    const datos = JSON.parse(datosJson);
    
    // Validar que tenga los campos necesarios
    if (!datos.nombre) {
      return { success: false, error: 'El archivo no contiene un nombre válido' };
    }
    
    // Crear el perfil con los datos importados
    const nuevoPerfil = {
      nombre: datos.nombre,
      materias: datos.materias || [],
    };
    
    savePerfil(nuevoPerfil);
    return { success: true, perfil: nuevoPerfil };
  } catch (error) {
    console.error('Error al importar:', error);
    return { success: false, error: 'El archivo no es válido o está corrupto' };
  }
}

// ===== EXPORTAR PERFIL =====
export function exportarPerfil() {
  const perfil = getPerfil();
  if (!perfil) return null;
  
  return {
    nombre: perfil.nombre,
    materias: perfil.materias,
    fechaExportacion: new Date().toISOString(),
    version: '1.0'
  };
}