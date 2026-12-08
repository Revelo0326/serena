
import api from './api';

// ==========================================
// CONSULTAR ESTUDIANTES
// ==========================================

export const obtenerEstudiantesAdmin = () => {
    return api('/estudiantes');
};

// ==========================================
// CONSULTAR PROFESIONALES ACTIVOS
// USADO EN EL INICIO DEL ADMINISTRADOR
// ==========================================

export const obtenerProfesionalesActivosAdmin = () => {
    return api('/profesionales');
};

// ==========================================
// CONSULTAR TODOS LOS PROFESIONALES
// INCLUYE ACTIVOS E INACTIVOS
// ==========================================

export const obtenerProfesionalesAdmin = () => {
    return api('/profesionales/administracion');
};

// ==========================================
// REGISTRAR PROFESIONAL
// ==========================================

export const registrarProfesional = (datos) => {
    return api('/usuarios/registro-profesional', {
        method: 'POST',
        body: JSON.stringify(datos)
    });
};

// ==========================================
// EDITAR DATOS DE UN PROFESIONAL
// ==========================================

export const actualizarProfesionalAdmin = (id, datos) => {
    return api(`/profesionales/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos)
    });
};

// ==========================================
// ACTIVAR O DESACTIVAR PROFESIONAL
// ==========================================

export const cambiarEstadoProfesionalAdmin = (id, estado) => {
    return api(`/profesionales/${id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado })
    });
};
