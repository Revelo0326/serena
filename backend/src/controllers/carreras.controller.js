
import {
    consultarCarreras
} from '../models/carreras.model.js';

// CONSULTAR TODAS LAS CARRERAS
export const obtenerCarreras = async (req, res) => {
    try {
        const carreras = await consultarCarreras();

        return res.json(carreras);

    } catch (error) {
        console.error('Error al consultar carreras:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar las carreras'
        });
    }
};
