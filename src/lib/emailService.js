// src/lib/emailService.js

// ✅ CONFIGURACIÓN DE EMAILJS
const EMAILJS_CONFIG = {
  serviceId: 'service_3gjd272',
  templateId: 'template_g0rjwa5',
  userId: 'S2Y4k7G1Ue7EABt0n'
};

// ===== ENVIAR CÓDIGO DE RECUPERACIÓN =====
export async function enviarCodigoRecuperacion(email, nombre, codigo) {
  console.log('📧 Enviando código de recuperación a:', email);
  console.log('📧 Código:', codigo);
  
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: EMAILJS_CONFIG.serviceId,
        template_id: EMAILJS_CONFIG.templateId,
        user_id: EMAILJS_CONFIG.userId,
        template_params: {
          to_email: email,
          to_name: nombre,
          codigo: codigo
        }
      })
    });
    
    const result = await response.text();
    console.log('📧 Respuesta de EmailJS:', result);
    
    if (response.ok) {
      return { success: true, message: 'Correo enviado correctamente' };
    } else {
      console.error('❌ EmailJS error:', result);
      return { success: false, error: result };
    }
  } catch (error) {
    console.error('❌ Error enviando correo:', error);
    return { success: false, error: error.message };
  }
}