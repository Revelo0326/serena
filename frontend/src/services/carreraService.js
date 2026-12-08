
import api from './api';

// CONSULTAR CARRERAS DISPONIBLES
export const obtenerCarreras = () => {
    return api('/carreras');
};
