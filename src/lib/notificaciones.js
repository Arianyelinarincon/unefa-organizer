// src/lib/notificaciones.js
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { calcularPrioridad } from './sistemaExperto';

const isNative = Capacitor.isNativePlatform();

export async function solicitarPermisos() {
  if (!isNative) return true;
  try {
    const permiso = await LocalNotifications.requestPermissions();
    return permiso.display === 'granted';
  } catch (error) {
    console.error('Error solicitando permisos:', error);
    return false;
  }
}

export async function enviarNotificacion({ titulo, cuerpo, id, fecha = null }) {
  if (!isNative) {
    console.log(`📱 [Notificación] ${titulo}: ${cuerpo}`);
    return;
  }

  try {
    const permiso = await solicitarPermisos();
    if (!permiso) {
      console.warn('Permisos de notificación denegados');
      return;
    }

    const notificacion = {
      id: id || Date.now(),
      title: titulo,
      body: cuerpo,
      schedule: fecha ? { at: new Date(fecha) } : { at: new Date(Date.now() + 5000) },
      sound: 'default',
      smallIcon: 'ic_stat_icon_config_sample',
    };

    await LocalNotifications.schedule(notificacion);
    console.log('✅ Notificación programada:', notificacion);
  } catch (error) {
    console.error('Error enviando notificación:', error);
  }
}

export async function notificarTareaCritica(tarea) {
  const titulo = `🔴 ¡Tarea Crítica!`;
  const cuerpo = `${tarea.titulo} - ${tarea.materia}`;
  await enviarNotificacion({
    titulo,
    cuerpo,
    id: `critica-${tarea.id}`,
  });
}

export async function recordatorioTarea(tarea) {
  const titulo = `⏰ Recordatorio: ${tarea.titulo}`;
  const cuerpo = `Tienes una tarea pendiente en ${tarea.materia}`;
  await enviarNotificacion({
    titulo,
    cuerpo,
    id: `recordatorio-${tarea.id}`,
  });
}

export async function programarRecordatoriosCriticos(tareas) {
  console.log('🔍 programarRecordatoriosCriticos recibió:', tareas);
  
  if (!tareas || !Array.isArray(tareas) || tareas.length === 0) {
    console.log('📱 No hay tareas válidas para programar recordatorios');
    return;
  }

  try {
    const criticas = tareas.filter(t => {
      try {
        return t && !t.completada && calcularPrioridad(t).prioridad === 'rojo';
      } catch (e) {
        console.error('❌ Error en tarea individual:', e);
        return false;
      }
    });
    
    console.log('📱 Tareas críticas encontradas:', criticas.length);
    
    for (const tarea of criticas) {
      const fechaRecordatorio = new Date();
      fechaRecordatorio.setHours(fechaRecordatorio.getHours() + 1);
      
      await enviarNotificacion({
        titulo: `🔴 ¡Tarea Crítica!`,
        cuerpo: `${tarea.titulo} - ${tarea.materia}`,
        id: `critica-${tarea.id}`,
        fecha: fechaRecordatorio,
      });
    }
  } catch (error) {
    console.error('❌ Error en programarRecordatoriosCriticos:', error);
  }
}