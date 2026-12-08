
import {
    consultarTodos
} from '../models/estudiantes.model.js';

// CONSULTAR TODOS LOS ESTUDIANTES
export const obtenerEstudiantes = async (req, res) => {
    try {
        const estudiantes = await consultarTodos();

        return res.json(estudiantes);

    } catch (error) {
        console.error('Error al consultar estudiantes:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar los estudiantes'
        });
    }
};
