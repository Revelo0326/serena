
import {
    consultarRecomendaciones,
    buscarAtencionProfesional,
    registrarRecomendacion
} from '../models/recomendaciones.model.js';

// CONSULTAR RECOMENDACIONES
export const obtenerRecomendaciones = async (req, res) => {
    try {
        const recomendaciones = await consultarRecomendaciones(
            req.usuario.rol,
            req.usuario.id_usuario
        );

        return res.json({
            mensaje: 'Recomendaciones consultadas correctamente',
            total: recomendaciones.length,
            recomendaciones
        });

    } catch (error) {
        console.error(
            'Error al consultar recomendaciones:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error al consultar las recomendaciones'
        });
    }
};

// REGISTRAR RECOMENDACIÓN
export const crearRecomendacion = async (req, res) => {
    try {
        const {
            id_atencion,
            descripcion
        } = req.body;

        // VALIDAR CAMPOS OBLIGATORIOS
        if (
            id_atencion === undefined ||
            id_atencion === null ||
            descripcion === undefined ||
            descripcion === null
        ) {
            return res.status(400).json({
                mensaje: 'El identificador de la atención y la descripción son obligatorios'
            });
        }

        // VALIDAR IDENTIFICADOR DE ATENCIÓN
        const idAtencion = Number(id_atencion);

        if (
            !Number.isSafeInteger(idAtencion) ||
            idAtencion <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El identificador de la atención no es válido'
            });
        }

        // VALIDAR DESCRIPCIÓN
        if (
            typeof descripcion !== 'string' ||
            descripcion.trim().length === 0
        ) {
            return res.status(400).json({
                mensaje: 'La descripción de la recomendación es obligatoria'
            });
        }

        const descripcionLimpia = descripcion.trim();

        // VERIFICAR QUE LA ATENCIÓN PERTENEZCA AL PROFESIONAL
        const atencion = await buscarAtencionProfesional(
            idAtencion,
            req.usuario.id_usuario
        );

        if (!atencion) {
            return res.status(404).json({
                mensaje: 'No se encontró una atención asociada a este profesional'
            });
        }

        // REGISTRAR RECOMENDACIÓN
        const recomendacion = await registrarRecomendacion({
            id_atencion: idAtencion,
            descripcion: descripcionLimpia
        });

        return res.status(201).json({
            mensaje: 'Recomendación registrada correctamente',
            recomendacion
        });

    } catch (error) {
        console.error(
            'Error al registrar recomendación:',
            error.message
        );

        if (error.code === '23503') {
            return res.status(400).json({
                mensaje: 'La atención indicada no existe'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar la recomendación'
        });
    }
};
