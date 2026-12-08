
import api from './api';

// ==========================================
// CONSULTAR ATENCIONES DEL PROFESIONAL
// ==========================================

export const obtenerAtenciones = async () => {
    return await api('/atenciones');
};

// ==========================================
// REGISTRAR UNA ATENCIÓN
// ==========================================

export const registrarAtencion = (datos) => {
    return api('/atenciones', {
        method: 'POST',
        body: JSON.stringify(datos)
    });
};
