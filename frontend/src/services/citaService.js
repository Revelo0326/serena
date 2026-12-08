
import api from './api';

// CONSULTAR CITAS DEL USUARIO AUTENTICADO
export const obtenerCitas = async () => {
    const respuesta = await api('/citas');

    return respuesta.citas;
};

// SOLICITAR UNA CITA
export const solicitarCita = (datos) => {
    return api('/citas', {
        method: 'POST',
        body: JSON.stringify(datos)
    });
};

// CANCELAR UNA CITA
export const cancelarCita = (idCita) => {
    return api(`/citas/${idCita}/cancelar`, {
        method: 'PATCH'
    });
};

// REPROGRAMAR UNA CITA
export const reprogramarCita = (idCita, datos) => {
    return api(`/citas/${idCita}/reprogramar`, {
        method: 'PATCH',
        body: JSON.stringify(datos)
    });
};
