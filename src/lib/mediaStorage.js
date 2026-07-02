// src/lib/mediaStorage.js
// Almacenamiento temporal de imágenes/videos para la web

const STORAGE_KEY = 'unefa_media_temp';

export function guardarMediaEnLocal(archivos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(archivos));
    return true;
  } catch (error) {
    console.error('Error guardando medios en localStorage:', error);
    return false;
  }
}

export function obtenerMediaLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function limpiarMediaLocal() {
  localStorage.removeItem(STORAGE_KEY);
}

// Para web: convertir archivo a Base64 y guardar
export function archivoABase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}