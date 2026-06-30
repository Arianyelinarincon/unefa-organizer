// Sistema Experto de Priorización Académica - UNEFA
// Urgencia (45%) + Peso en nota (35%) + Dificultad (20%) → score 0-100
// ROJO ≥65 | NARANJA 35-64 | VERDE <35

import { differenceInDays, parseISO, startOfDay } from 'date-fns';

export function calcularDiasRestantes(fechaEntrega) {
  const hoy = startOfDay(new Date());
  const fecha = startOfDay(typeof fechaEntrega === 'string' ? parseISO(fechaEntrega) : fechaEntrega);
  return differenceInDays(fecha, hoy);
}

function scoreUrgencia(diasRestantes) {
  if (diasRestantes <= 0) return 100;
  if (diasRestantes === 1) return 90;
  if (diasRestantes <= 3) return 75;
  if (diasRestantes <= 7) return 55;
  if (diasRestantes <= 14) return 35;
  if (diasRestantes <= 30) return 15;
  return 5;
}

function scorePesoNota(porcentaje) {
  const p = Math.min(100, Math.max(0, porcentaje));
  // Curva no lineal: penaliza más las evaluaciones de alto peso
  if (p >= 40) return 100;
  if (p >= 25) return 80;
  if (p >= 15) return 60;
  if (p >= 10) return 40;
  if (p >= 5) return 20;
  return 10;
}

function scoreDificultad(dificultad) {
  const d = Math.min(10, Math.max(1, dificultad));
  return ((d - 1) / 9) * 100;
}

export function calcularPrioridad(tarea) {
  const diasRestantes = calcularDiasRestantes(tarea.fecha_entrega);

  // Scores individuales
  const sUrgencia = scoreUrgencia(diasRestantes);
  const sNota = scorePesoNota(tarea.porcentaje_nota || 0);
  const sDificultad = scoreDificultad(tarea.dificultad || 5);

  // Ponderación
  const puntuacion = Math.round(
    sUrgencia * 0.45 +
    sNota * 0.35 +
    sDificultad * 0.20
  );

  // Clasificación por umbral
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
      scorePesoNota: sNota,
      scoreDificultad: sDificultad,
    }
  };
}

export function ordenarPorPrioridad(tareas) {
  return [...tareas].sort((a, b) => {
    const pA = calcularPrioridad(a);
    const pB = calcularPrioridad(b);
    return pB.puntuacion - pA.puntuacion;
  });
}

export function getPrioridadConfig(prioridad) {
  const configs = {
    rojo: {
      label: 'Crítica',
      badge: 'bg-red-100 text-red-600 border border-red-200',
      dot: 'bg-red-400',
      card: 'border-red-200 bg-red-50',
      glow: 'glow-red',
      text: 'text-red-500',
      icon: '🔴',
      hex: '#ef4444',
    },
    naranja: {
      label: 'Moderada',
      badge: 'bg-orange-100 text-orange-600 border border-orange-200',
      dot: 'bg-orange-400',
      card: 'border-orange-200 bg-orange-50',
      glow: 'glow-orange',
      text: 'text-orange-500',
      icon: '🟠',
      hex: '#f97316',
    },
    verde: {
      label: 'Controlada',
      badge: 'bg-emerald-100 text-emerald-600 border border-emerald-200',
      dot: 'bg-emerald-400',
      card: 'border-emerald-200 bg-emerald-50',
      glow: 'glow-green',
      text: 'text-emerald-600',
      icon: '🟢',
      hex: '#10b981',
    }
  };
  return configs[prioridad] || configs.verde;
}

export function getRecomendacion(resultado) {
  const { prioridad, diasRestantes, detalle } = resultado;

  if (prioridad === 'rojo') {
    if (diasRestantes <= 0) return '⚠️ Esta evaluación ya venció. Comunícate con tu profesor de inmediato.';
    if (diasRestantes === 1) return '🚨 ¡Mañana es la evaluación! Enfoca TODO tu tiempo en esto ahora.';
    return `🔴 Prioridad crítica. Tienes ${diasRestantes} días. El alto peso en nota y dificultad requieren atención inmediata.`;
  }

  if (prioridad === 'naranja') {
    return `🟠 Prioridad moderada. ${diasRestantes > 0 ? `Tienes ${diasRestantes} días.` : ''} Planifica sesiones de estudio esta semana.`;
  }

  return `🟢 Controlada. ${diasRestantes > 0 ? `Tienes ${diasRestantes} días.` : ''} Puedes programarlo para más adelante, pero no lo descuides.`;
}