// src/lib/arrayUtils.js

/**
 * Asegura que un valor sea un array
 * @param {any} value - El valor a verificar
 * @param {any} defaultValue - Valor por defecto si no es array
 * @returns {Array}
 */
export function ensureArray(value, defaultValue = []) {
  if (Array.isArray(value)) {
    return value;
  }
  if (value && typeof value === 'object') {
    // Si es un objeto, intentar extraer un array
    if (Array.isArray(value.data)) return value.data;
    if (Array.isArray(value.items)) return value.items;
    if (Array.isArray(value.results)) return value.results;
    // Buscar cualquier propiedad que sea un array
    for (const key of Object.keys(value)) {
      if (Array.isArray(value[key])) {
        console.log(`📋 Usando value.${key} como array`);
        return value[key];
      }
    }
  }
  console.warn('⚠️ No se pudo obtener un array de:', value);
  return defaultValue;
}

/**
 * Filtra un array de forma segura
 * @param {any} array - El array a filtrar
 * @param {Function} callback - Función de filtro
 * @param {Array} defaultValue - Valor por defecto si no es array
 * @returns {Array}
 */
export function safeFilter(array, callback, defaultValue = []) {
  const safeArray = ensureArray(array, defaultValue);
  try {
    return safeArray.filter(callback);
  } catch (error) {
    console.error('❌ Error en safeFilter:', error);
    return defaultValue;
  }
}

/**
 * Mapea un array de forma segura
 * @param {any} array - El array a mapear
 * @param {Function} callback - Función de mapa
 * @param {Array} defaultValue - Valor por defecto si no es array
 * @returns {Array}
 */
export function safeMap(array, callback, defaultValue = []) {
  const safeArray = ensureArray(array, defaultValue);
  try {
    return safeArray.map(callback);
  } catch (error) {
    console.error('❌ Error en safeMap:', error);
    return defaultValue;
  }
}