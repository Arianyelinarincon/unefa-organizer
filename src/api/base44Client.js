import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

// ===== CLIENTE DE BASE44 SIN AUTENTICACIÓN OBLIGATORIA =====
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  // 🔧 Evita errores 401 al cargar la app
  requiresAuth: false,
  appBaseUrl
});