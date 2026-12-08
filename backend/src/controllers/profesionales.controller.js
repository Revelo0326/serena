import {
    consultarTodos,
    consultarTodosAdministracion,
    actualizarProfesional,
    cambiarEstadoProfesional
} from '../models/profesionales.model.js';


// ==========================================
// CONSULTAR PROFESIONALES ACTIVOS
// USADO POR LOS ESTUDIANTES
// ==========================================

export const obtenerProfesionales = async (req, res) => {
    try {
        const profesionales = await consultarTodos();

        return res.json(profesionales);

    } catch (error) {
        console.error('Error al consultar profesionales:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar los profesionales'
        });
    }
};


// ==========================================
// CONSULTAR PROFESIONALES PARA ADMINISTRACIÓN
// INCLUYE ACTIVOS E INACTIVOS
// ==========================================

export const obtenerProfesionalesAdministracion = async (req, res) => {
    try {
        const profesionales = await consultarTodosAdministracion();

        return res.json(profesionales);

    } catch (error) {
        console.error('Error al consultar profesionales para administración:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar los profesionales'
        });
    }
};


// ==========================================
// ACTUALIZAR DATOS DE UN PROFESIONAL
// ==========================================

export const editarProfesional = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del profesional no es válido'
            });
        }

        const {
            nombre_completo,
            documento,
            correo_institucional,
            tarjeta_profesional
        } = req.body;

        if (
            !nombre_completo?.trim() ||
            !documento?.trim() ||
            !correo_institucional?.trim() ||
            !tarjeta_profesional?.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        const datos = {
            nombre_completo: nombre_completo.trim(),
            documento: documento.trim(),
            correo_institucional: correo_institucional.trim().toLowerCase(),
            tarjeta_profesional: tarjeta_profesional.trim()
        };

        const actualizado = await actualizarProfesional(id, datos);

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró el profesional'
            });
        }

        return res.json({
            mensaje: 'Los datos del profesional se actualizaron correctamente'
        });

    } catch (error) {
        console.error('Error al editar profesional:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El documento, correo o tarjeta profesional ya está registrado'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar los datos del profesional'
        });
    }
};


// ==========================================
// ACTIVAR O DESACTIVAR UN PROFESIONAL
// ==========================================

export const actualizarEstadoProfesional = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { estado } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del profesional no es válido'
            });
        }

        if (typeof estado !== 'boolean') {
            return res.status(400).json({
                mensaje: 'El estado debe ser verdadero o falso'
            });
        }

        const actualizado = await cambiarEstadoProfesional(id, estado);

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró el profesional'
            });
        }

        return res.json({
            mensaje: estado
                ? 'La cuenta del profesional fue activada correctamente'
                : 'La cuenta del profesional fue desactivada correctamente'
        });

    } catch (error) {
        console.error('Error al cambiar el estado del profesional:', error.message);

        return res.status(500).json({
            mensaje: 'Error al cambiar el estado del profesional'
        });
    }
};