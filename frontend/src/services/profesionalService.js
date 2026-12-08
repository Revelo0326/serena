import api from './api';

// CONSULTAR TODOS LOS PROFESIONALES
export const obtenerProfesionales = () => {
    return api('/profesionales');
};