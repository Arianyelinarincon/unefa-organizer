// src/lib/notificaciones.js
import { LocalNotifications } from '@capacitor/local-notifications';
import { calcularDiasRestantes } from './sistemaExperto';

// ===== SOLICITAR PERMISOS =====
export async function solicitarPermisos() {
  try {
    console.log('📱 Solicitando permisos de notificaciones...');
    
    // ✅ SOLO USAR CAPACITOR (sin fallback web)
    const permiso = await LocalNotifications.requestPermissions();
    console.log('📱 Permiso:', permiso);
    
    if (permiso.display === 'granted') {
      console.log('✅ Permiso concedido');
      return { success: true, permiso: 'granted' };
    } else {
      console.warn('⚠️ Permiso denegado');
      return { success: false, permiso: 'denied' };
    }
  } catch (error) {
    console.error('❌ Error solicitando permisos:', error);
    return { success: false, error: error.message };
  }
}

// ===== PROGRAMAR NOTIFICACIONES =====
export async function programarRecordatoriosCriticos(tareas) {
  if (!tareas || !Array.isArray(tareas) || tareas.length === 0) {
    console.log('⚠️ No hay tareas');
    return;
  }

  // ✅ Obtener tareas críticas
  const tareasCriticas = tareas.filter(t => {
    if (t.completada) return false;
    const dias = calcularDiasRestantes(t.fecha_entrega);
    return dias <= 2 && dias >= -1;
  });

  if (tareasCriticas.length === 0) {
    console.log('✅ No hay tareas críticas');
    return;
  }

  console.log(`🔔 ${tareasCriticas.length} notificaciones`);

  const notifications = tareasCriticas.map((tarea, index) => {
    const dias = calcularDiasRestantes(tarea.fecha_entrega);
    let mensaje = '';
    if (dias < 0) mensaje = '⚠️ ¡VENCIDA!';
    else if (dias === 0) mensaje = '⚠️ ¡HOY!';
    else if (dias === 1) mensaje = '⚠️ ¡MAÑANA!';
    else if (dias === 2) mensaje = '⚠️ ¡En 2 días!';

    return {
      id: Date.now() + index + Math.floor(Math.random() * 1000),
      title: `📚 ${tarea.materia || 'UOrganizer'}`,
      body: `${mensaje}\n📝 ${tarea.titulo}`,
      schedule: { at: new Date(Date.now() + 3000) },
      sound: 'beep.wav',
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#4A6CF7',
      actionTypeId: 'open',
      extra: { tareaId: tarea.id }
    };
  });

  try {
    await LocalNotifications.schedule({ notifications });
    console.log(`✅ ${notifications.length} programadas`);
    
    // Verificar
    const pending = await LocalNotifications.getPending();
    console.log(`📋 Pendientes: ${pending.notifications.length}`);
  } catch (error) {
    console.error('❌ Error programando:', error);
  }
}

// ===== ESCUCHAR NOTIFICACIONES =====
export function escucharNotificaciones() {
  try {
    LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
      console.log('📱 Click en notificación:', action);
      if (action.notification.extra?.tareaId) {
        window.location.href = `/tarea/${action.notification.extra.tareaId}`;
      }
    });
    console.log('✅ Listener activado');
  } catch (error) {
    console.error('❌ Error listener:', error);
  }
}

// ===== PROBAR NOTIFICACIÓN =====
export async function probarNotificacion() {
  try {
    console.log('🔔 Probando notificación...');
    
    // ✅ Solo Capacitor
    const permiso = await LocalNotifications.requestPermissions();
    
    if (permiso.display === 'granted') {
      const testId = Date.now();
      
      await LocalNotifications.schedule({
        notifications: [{
          id: testId,
          title: '🔔 UOrganizer',
          body: '✅ ¡Notificación de prueba!',
          schedule: { at: new Date(Date.now() + 1000) },
          sound: 'beep.wav',
          smallIcon: 'ic_stat_icon_config_sample',
          iconColor: '#4A6CF7'
        }]
      });
      
      console.log(`✅ Notificación de prueba enviada (ID: ${testId})`);
      
      const pending = await LocalNotifications.getPending();
      console.log(`📋 Pendientes: ${pending.notifications.length}`);
      
      alert('✅ Notificación de prueba enviada. Revisa la bandeja.');
    } else {
      alert('❌ Permiso denegado. Actívalo en Ajustes → Apps → UOrganizer → Permisos → Notificaciones');
    }
  } catch (error) {
    console.error('❌ Error:', error);
    alert('❌ Error: ' + error.message);
  }
}