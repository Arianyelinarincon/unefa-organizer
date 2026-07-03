// Sistema Experto con Aprendizaje de Patrones
// Basado en: Urgencia (días restantes) + Dificultad + Historial de cumplimiento
// ROJO ≥65 | NARANJA 35-64 | VERDE <35

import { differenceInDays, parseISO, startOfDay, isValid } from 'date-fns';

// ===== BASE DE CONOCIMIENTO (aprende con el tiempo) =====
const HISTORIAL_KEY = 'unefa_historial_aprendizaje';

// Estructura del historial:
// {
//   "Matemáticas": { total: 10, completadas: 8, promedio: 80% },
//   "Física": { total: 5, completadas: 2, promedio: 40% },
// }

function getHistorial() {
  try {
    const raw = localStorage.getItem(HISTORIAL_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function guardarHistorial(historial) {
  localStorage.setItem(HISTORIAL_KEY, JSON.stringify(historial));
}

export function registrarResultadoTarea(categoria, completada) {
  try {
    const historial = getHistorial();
    if (!historial[categoria]) {
      historial[categoria] = { total: 0, completadas: 0 };
    }
    historial[categoria].total += 1;
    if (completada) {
      historial[categoria].completadas += 1;
    }
    historial[categoria].promedio = Math.round(
      (historial[categoria].completadas / historial[categoria].total) * 100
    );
    guardarHistorial(historial);
    return historial[categoria];
  } catch (error) {
    console.error('Error registrando resultado:', error);
    return null;
  }
}

function scoreHistorial(categoria) {
  try {
    const historial = getHistorial();
    const data = historial[categoria];
    if (!data || data.total < 3) {
      return 50;
    }
    const porcentaje = data.promedio;
    if (porcentaje >= 80) return 20;
    if (porcentaje >= 60) return 40;
    if (porcentaje >= 40) return 60;
    if (porcentaje >= 20) return 80;
    return 100;
  } catch {
    return 50;
  }
}

export function calcularDiasRestantes(fechaEntrega) {
  try {
    if (!fechaEntrega) return 30;
    let fecha;
    if (typeof fechaEntrega === 'string') {
      fecha = parseISO(fechaEntrega);
    } else {
      fecha = fechaEntrega;
    }
    if (!isValid(fecha)) {
      console.warn('Fecha inválida:', fechaEntrega);
      return 30;
    }
    const hoy = startOfDay(new Date());
    const fechaComparar = startOfDay(fecha);
    return differenceInDays(fechaComparar, hoy);
  } catch (error) {
    console.error('Error calculando días restantes:', error);
    return 30;
  }
}

function scoreUrgencia(diasRestantes) {
  if (diasRestantes === undefined || diasRestantes === null) return 10;
  if (diasRestantes > 30) return 5;
  if (diasRestantes <= 0) return 100;
  if (diasRestantes === 1) return 90;
  if (diasRestantes <= 3) return 75;
  if (diasRestantes <= 7) return 55;
  if (diasRestantes <= 14) return 35;
  if (diasRestantes <= 30) return 15;
  return 5;
}

function scoreDificultad(dificultad) {
  const d = Math.min(10, Math.max(1, dificultad || 5));
  return ((d - 1) / 9) * 100;
}

export function calcularPrioridad(tarea) {
  try {
    // ✅ VALIDACIÓN DE TAREA
    if (!tarea || typeof tarea !== 'object') {
      console.warn('Tarea inválida en calcularPrioridad:', tarea);
      return {
        prioridad: 'verde',
        puntuacion: 10,
        diasRestantes: 30,
        detalle: {
          scoreUrgencia: 10,
          scoreDificultad: 10,
          scoreHistorial: 50,
        }
      };
    }

    const diasRestantes = calcularDiasRestantes(tarea.fecha_entrega);

    const sUrgencia = scoreUrgencia(diasRestantes);
    const sDificultad = scoreDificultad(tarea.dificultad || 5);
    const sHistorial = scoreHistorial(tarea.materia);

    const puntuacion = Math.round(
      sUrgencia * 0.50 +
      sDificultad * 0.25 +
      sHistorial * 0.25
    );

    let prioridad;
    if (puntuacion >= 65) {
      prioridad = 'rojo';
    } else if (puntuacion >= 35) {
      prioridad = 'naranja';
    } else {
      prioridad = 'verde';
    }

    return {
      prioridad,
      puntuacion,
      diasRestantes,
      detalle: {
        scoreUrgencia: sUrgencia,
        scoreDificultad: sDificultad,
        scoreHistorial: sHistorial,
      }
    };
  } catch (error) {
    console.error('Error calculando prioridad:', error);
    return {
      prioridad: 'verde',
      puntuacion: 10,
      diasRestantes: 30,
      detalle: {
        scoreUrgencia: 10,
        scoreDificultad: 10,
        scoreHistorial: 50,
      }
    };
  }
}

export function getRecomendacion(resultado, categoria) {
  const { prioridad, diasRestantes } = resultado;
  const historial = getHistorial();
  const data = historial[categoria];

  let mensajeHistorial = '';
  if (data && data.total >= 3) {
    mensajeHistorial = ` 📊 Historial: ${data.promedio}% de cumplimiento en "${categoria}" (${data.total} tareas)`;
  }

  if (prioridad === 'rojo') {
    if (diasRestantes <= 0) return `⚠️ ¡VENCIÓ!${mensajeHistorial}`;
    if (diasRestantes === 1) return `🚨 ¡MAÑANA!${mensajeHistorial}`;
    return `🔴 Prioridad crítica. Tienes ${diasRestantes} días.${mensajeHistorial}`;
  }

  if (prioridad === 'naranja') {
    return `🟠 Prioridad moderada.${diasRestantes > 0 ? ` Tienes ${diasRestantes} días.` : ''}${mensajeHistorial}`;
  }

  return `🟢 Prioridad controlada.${diasRestantes > 0 ? ` Tienes ${diasRestantes} días.` : ''}${mensajeHistorial}`;
}

export function getPrioridadConfig(prioridad) {
  const configs = {
    rojo: {
      label: 'Crítica',
      badge: 'bg-red-100 text-red-600 border border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800/30',
      dot: 'bg-red-500',
      card: 'border-red-200 bg-red-50 dark:border-red-800/40 dark:bg-red-950/20',
      glow: 'glow-red',
      text: 'text-red-600 dark:text-red-400',
      icon: '🔴',
      hex: '#ef4444',
    },
    naranja: {
      label: 'Moderada',
      badge: 'bg-orange-100 text-orange-600 border border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800/30',
      dot: 'bg-orange-500',
      card: 'border-orange-200 bg-orange-50 dark:border-orange-800/40 dark:bg-orange-950/20',
      glow: 'glow-orange',
      text: 'text-orange-600 dark:text-orange-400',
      icon: '🟠',
      hex: '#f97316',
    },
    verde: {
      label: 'Controlada',
      badge: 'bg-emerald-100 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/30',
      dot: 'bg-emerald-500',
      card: 'border-emerald-200 bg-emerald-50 dark:border-emerald-800/40 dark:bg-emerald-950/20',
      glow: 'glow-green',
      text: 'text-emerald-600 dark:text-emerald-400',
      icon: '🟢',
      hex: '#10b981',
    }
  };
  return configs[prioridad] || configs.verde;
}

// ✅ FUNCIÓN CORREGIDA CON VALIDACIÓN DE ARRAY
export function ordenarPorPrioridad(tareas) {
  try {
    // ✅ VALIDACIÓN ESTRICTA
    if (!tareas) {
      console.warn('ordenarPorPrioridad: tareas es null o undefined');
      return [];
    }
    
    if (!Array.isArray(tareas)) {
      console.warn('ordenarPorPrioridad: tareas NO es un array:', typeof tareas, tareas);
      return [];
    }
    
    if (tareas.length === 0) {
      return [];
    }

    return [...tareas].sort((a, b) => {
      try {
        const pA = calcularPrioridad(a);
        const pB = calcularPrioridad(b);
        return pB.puntuacion - pA.puntuacion;
      } catch (error) {
        console.error('Error ordenando tarea:', error);
        return 0;
      }
    });
  } catch (error) {
    console.error('Error ordenando tareas:', error);
    return Array.isArray(tareas) ? tareas : [];
  }
}