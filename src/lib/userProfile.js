/**
 * Gestión del perfil local del usuario (nombre + materias personalizadas).
 * Se guarda en localStorage.
 */

const KEY = 'unefa_perfil';

export function getPerfil() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePerfil(perfil) {
  localStorage.setItem(KEY, JSON.stringify(perfil));
}

export function getMaterias() {
  const perfil = getPerfil();
  return perfil?.materias || [];
}

export function isOnboardingDone() {
  const perfil = getPerfil();
  return !!(perfil?.nombre && perfil?.materias?.length > 0);
}