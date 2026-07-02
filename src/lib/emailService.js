// src/lib/emailService.js
import emailjs from '@emailjs/browser';

// ===== CREDENCIALES DE EMAILJS (se cargan desde .env.local) =====
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'user_abc123def456';
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_abc123';
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_xyz789';

// Inicializar EmailJS
emailjs.init(PUBLIC_KEY);

// ===== ENVIAR CÓDIGO DE RECUPERACIÓN =====
export async function enviarCodigoRecuperacion(email, nombre, codigo) {
    try {
        const templateParams = {
            nombre: nombre,
            email: email,
            codigo: codigo,
        };

        const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams);
        
        return { success: true, message: 'Correo enviado correctamente' };
    } catch (error) {
        console.error('Error al enviar correo:', error);
        return { success: false, error: 'No se pudo enviar el correo' };
    }
}