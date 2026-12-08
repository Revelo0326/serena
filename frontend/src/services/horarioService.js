
import api from './api';

// ==========================================
// CONSULTAR HORARIOS DISPONIBLES
// Para las pantallas que necesitan horarios reservables
// ==========================================

export const obtenerHorariosDisponibles = (idProfesional) => {
    return api(`/horarios?id_profesional=${idProfesional}`);
};

// ==========================================
// CONSULTAR HORARIOS DEL PROFESIONAL
// Incluye disponibles y bloqueados
// ==========================================

export const obtenerMisHorarios = () => {
    return api('/horarios/mis-horarios');
};

// ==========================================
// REGISTRAR NUEVO HORARIO
// ==========================================

export const crearHorario = (datos) => {
    return api('/horarios', {
        method: 'POST',
        body: JSON.stringify(datos)
    });
};

// ==========================================
// BLOQUEAR O HABILITAR HORARIO
// ==========================================

export const cambiarEstadoHorario = (idHorario, estado) => {
    return api(`/horarios/${idHorario}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado })
    });
};
