import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

// ===== CLIENTE DE BASE44 SIN AUTENTICACIÓN OBLIGATORIA =====
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl
});

// ✅ INTERCEPTOR PARA ASEGURAR QUE LAS RESPUESTAS SEAN ARRAYS
const originalList = base44.entities.Tarea.list;
base44.entities.Tarea.list = async function(...args) {
  try {
    const result = await originalList.apply(this, args);
    console.log('📋 Tareas obtenidas:', result);
    // ✅ Asegurar que siempre devuelva un array
    if (Array.isArray(result)) {
      return result;
    } else if (result && typeof result === 'object') {
      // Si es un objeto, intentar extraer un array
      if (Array.isArray(result.data)) return result.data;
      if (Array.isArray(result.items)) return result.items;
      if (Array.isArray(result.results)) return result.results;
      // Si tiene un campo que parece ser un array, usarlo
      for (const key of Object.keys(result)) {
        if (Array.isArray(result[key])) {
          console.log(`📋 Usando result.${key} como array`);
          return result[key];
        }
      }
      // Si no hay array, devolver un array vacío
      console.warn('⚠️ No se encontró un array en la respuesta:', result);
      return [];
    }
    return [];
  } catch (error) {
    console.error('❌ Error en Tarea.list:', error);
    return [];
  }
};

// ✅ TAMBIÉN PARA APUNTES
const originalApunteList = base44.entities.Apunte.list;
base44.entities.Apunte.list = async function(...args) {
  try {
    const result = await originalApunteList.apply(this, args);
    console.log('📋 Apuntes obtenidos:', result);
    if (Array.isArray(result)) {
      return result;
    } else if (result && typeof result === 'object') {
      if (Array.isArray(result.data)) return result.data;
      if (Array.isArray(result.items)) return result.items;
      if (Array.isArray(result.results)) return result.results;
      for (const key of Object.keys(result)) {
        if (Array.isArray(result[key])) {
          console.log(`📋 Usando result.${key} como array`);
          return result[key];
        }
      }
      return [];
    }
    return [];
  } catch (error) {
    console.error('❌ Error en Apunte.list:', error);
    return [];
  }
};