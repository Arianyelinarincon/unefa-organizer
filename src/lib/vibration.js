// src/lib/vibration.js

/**
 * Vibrar el dispositivo
 * @param {number|Array} pattern - Tiempo en ms o patrón de vibración
 * @returns {boolean} - Si la vibración fue exitosa
 */
export function vibrate(pattern = 50) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
      return true;
    } catch (error) {
      console.warn('⚠️ Error al vibrar:', error);
      return false;
    }
  }
  console.warn('⚠️ Vibración no soportada');
  return false;
}

/**
 * Vibrar al completar una tarea (3 vibraciones cortas)
 */
export function vibrateSuccess() {
  return vibrate([50, 50, 50]);
}

/**
 * Vibrar al eliminar algo (patrón de alerta)
 */
export function vibrateDelete() {
  return vibrate([100, 50, 100, 50, 100]);
}

/**
 * Vibrar al recibir notificación
 */
export function vibrateNotification() {
  return vibrate([200, 100, 200]);
}