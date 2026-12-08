
import api from './api';

// ==========================================
// OBTENER NOTIFICACIONES
// ==========================================

export const obtenerNotificaciones = async () => {
    const respuesta = await api('/notificaciones');

    return respuesta.notificaciones || [];
};

// ==========================================
// MARCAR UNA NOTIFICACIÓN COMO LEÍDA
// ==========================================

export const marcarNotificacionLeida = (idNotificacion) => {
    return api(`/notificaciones/${idNotificacion}/leida`, {
        method: 'PATCH'
    });
};

// ==========================================
// MARCAR TODAS COMO LEÍDAS
// ==========================================

export const marcarTodasLeidas = () => {
    return api('/notificaciones/leer-todas', {
        method: 'PATCH'
    });
};
