
import {
    consultarDisponibles,
    consultarHorariosProfesional,
    consultarFechaActual,
    buscarProfesionalPorUsuario,
    registrarHorario,
    cambiarEstadoHorario
} from '../models/horarios.model.js';

// ==========================================
// CONSULTAR HORARIOS DISPONIBLES
// ==========================================

export const obtenerHorarios = async (req, res) => {

    try {

        const { id_profesional } = req.query;

        if (
            id_profesional !== undefined &&
            (
                !/^\d+$/.test(id_profesional) ||
                Number(id_profesional) <= 0
            )
        ) {
            return res.status(400).json({
                mensaje: 'Debe proporcionar un identificador de profesional válido'
            });
        }

        const horarios = await consultarDisponibles(
            id_profesional ? Number(id_profesional) : null
        );

        return res.status(200).json(horarios);

    } catch (error) {

        console.error('Error al consultar horarios:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar los horarios disponibles'
        });

    }

};

// ==========================================
// CONSULTAR HORARIOS DEL PROFESIONAL
// Disponibles y bloqueados
// ==========================================

export const obtenerMisHorarios = async (req, res) => {

    try {

        const profesional = await buscarProfesionalPorUsuario(
            req.usuario.id_usuario
        );

        if (!profesional) {

            return res.status(404).json({
                mensaje: 'No se encontró un perfil profesional asociado a esta cuenta'
            });

        }

        const horarios = await consultarHorariosProfesional(
            profesional.id_profesional
        );

        return res.status(200).json(horarios);

    } catch (error) {

        console.error('Error al consultar mis horarios:', error.message);

        return res.status(500).json({
            mensaje: 'No fue posible consultar tus horarios'
        });

    }

};

// ==========================================
// REGISTRAR HORARIO
// ==========================================

export const crearHorario = async (req, res) => {

    try {

        const {
            fecha,
            hora_inicio,
            duracion_minutos
        } = req.body;

        if (
            !fecha ||
            !hora_inicio ||
            duracion_minutos === undefined ||
            duracion_minutos === null
        ) {

            return res.status(400).json({
                mensaje: 'La fecha, la hora de inicio y la duración son obligatorias'
            });

        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {

            return res.status(400).json({
                mensaje: 'La fecha debe tener el formato AAAA-MM-DD'
            });

        }

        const fechaObjeto = new Date(`${fecha}T00:00:00Z`);

        if (
            Number.isNaN(fechaObjeto.getTime()) ||
            fechaObjeto.toISOString().slice(0, 10) !== fecha
        ) {

            return res.status(400).json({
                mensaje: 'La fecha no es válida'
            });

        }

        const fechaActual = await consultarFechaActual();

        const fechaActualTexto = fechaActual instanceof Date
            ? fechaActual.toISOString().slice(0, 10)
            : String(fechaActual).slice(0, 10);

        if (fecha < fechaActualTexto) {

            return res.status(400).json({
                mensaje: 'No puedes registrar horarios en fechas anteriores a hoy'
            });

        }

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora_inicio)) {

            return res.status(400).json({
                mensaje: 'La hora debe tener el formato HH:MM'
            });

        }

        const duracion = Number(duracion_minutos);

        if (!Number.isInteger(duracion) || duracion <= 0) {

            return res.status(400).json({
                mensaje: 'La duración debe ser un número entero mayor que cero'
            });

        }

        const profesional = await buscarProfesionalPorUsuario(
            req.usuario.id_usuario
        );

        if (!profesional) {

            return res.status(404).json({
                mensaje: 'No se encontró un perfil profesional asociado a esta cuenta'
            });

        }

        const horario = await registrarHorario({
            id_profesional: profesional.id_profesional,
            fecha,
            hora_inicio,
            duracion_minutos: duracion
        });

        return res.status(201).json({
            mensaje: 'Horario registrado correctamente',
            horario
        });

    } catch (error) {

        console.error('Error al registrar horario:', error.message);

        if (error.code === '23505') {

            return res.status(409).json({
                mensaje: 'Ya existe un horario registrado para esa fecha y hora de inicio'
            });

        }

        return res.status(500).json({
            mensaje: 'Error al registrar el horario'
        });

    }

};

// ==========================================
// BLOQUEAR O HABILITAR HORARIO
// ==========================================

export const actualizarEstadoHorario = async (req, res) => {

    try {

        const idHorario = Number(req.params.id);

        const { estado } = req.body;

        if (
            !Number.isInteger(idHorario) ||
            idHorario <= 0
        ) {

            return res.status(400).json({
                mensaje: 'El identificador del horario no es válido'
            });

        }

        if (!['disponible', 'bloqueado'].includes(estado)) {

            return res.status(400).json({
                mensaje: 'El estado solicitado no es válido'
            });

        }

        const profesional = await buscarProfesionalPorUsuario(
            req.usuario.id_usuario
        );

        if (!profesional) {

            return res.status(404).json({
                mensaje: 'No se encontró un perfil profesional asociado a esta cuenta'
            });

        }

        const horario = await cambiarEstadoHorario(
            idHorario,
            profesional.id_profesional,
            estado
        );

        if (!horario) {

            return res.status(409).json({
                mensaje: 'No se encontró el horario o ya no se puede modificar porque está reservado o no te pertenece'
            });

        }

        return res.status(200).json({
            mensaje: estado === 'bloqueado'
                ? 'Horario bloqueado correctamente'
                : 'Horario habilitado correctamente',
            horario
        });

    } catch (error) {

        console.error('Error al actualizar horario:', error.message);

        return res.status(500).json({
            mensaje: 'No fue posible actualizar el estado del horario'
        });

    }

};
