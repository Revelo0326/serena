
import {
    consultarEspecialidades
} from '../models/especializaciones.model.js';

// CONSULTAR TODAS LAS ESPECIALIDADES
export const obtenerEspecialidades = async (req, res) => {
    try {
        const especialidades = await consultarEspecialidades();

        return res.json(especialidades);

    } catch (error) {
        console.error('Error al consultar especialidades:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar las especialidades'
        });
    }
};
