
import * as Atenciones from '../models/atenciones.model.js';

// ==========================================
// CONSULTAR ATENCIONES DEL PROFESIONAL
// ==========================================

export const consultarAtenciones = async (req, res) => {

    try {

        const atenciones = await Atenciones.consultarAtenciones(
            req.usuario.id_usuario
        );

        return res.json(atenciones);

    } catch (error) {

        console.error('Error al consultar atenciones:', error);

        return res.status(500).json({
            mensaje: 'Error al consultar las atenciones'
        });

    }

};

// ==========================================
// REGISTRAR ATENCIÓN
// SOLAMENTE PROFESIONALES
// ==========================================

export const registrarAtencion = async (req, res) => {

    let conexion;
    let transaccionIniciada = false;

    try {

        const {
            id_cita,
            asistencia,
            diagnostico,
            notas_evolucion
        } = req.body;

        // ==========================================
        // VALIDAR IDENTIFICADOR DE CITA
        // ==========================================

        if (
            id_cita === undefined ||
            id_cita === null ||
            id_cita === '' ||
            !Number.isInteger(Number(id_cita)) ||
            Number(id_cita) <= 0
        ) {

            return res.status(400).json({
                mensaje: 'Debes proporcionar un identificador de cita válido'
            });

        }

        // ==========================================
        // VALIDAR ASISTENCIA
        // ==========================================

        if (!['asistida', 'no_asistida'].includes(asistencia)) {

            return res.status(400).json({
                mensaje: 'La asistencia debe ser asistida o no_asistida'
            });

        }

        // ==========================================
        // VALIDAR DIAGNÓSTICO
        // ==========================================

        if (
            diagnostico !== undefined &&
            diagnostico !== null &&
            typeof diagnostico !== 'string'
        ) {

            return res.status(400).json({
                mensaje: 'El diagnóstico debe ser un texto válido'
            });

        }

        // ==========================================
        // VALIDAR NOTAS DE EVOLUCIÓN
        // ==========================================

        if (
            notas_evolucion !== undefined &&
            notas_evolucion !== null &&
            typeof notas_evolucion !== 'string'
        ) {

            return res.status(400).json({
                mensaje: 'Las notas de evolución deben ser un texto válido'
            });

        }

        // ==========================================
        // OBTENER CONEXIÓN
        // ==========================================

        conexion = await Atenciones.obtenerConexion();

        // ==========================================
        // INICIAR TRANSACCIÓN
        // ==========================================

        await conexion.query('BEGIN');
        transaccionIniciada = true;

        // ==========================================
        // COMPROBAR QUE LA CITA PERTENEZCA
        // AL PROFESIONAL AUTENTICADO
        // ==========================================

        const cita = await Atenciones.buscarCitaProfesional(
            conexion,
            Number(id_cita),
            req.usuario.id_usuario
        );

        // ==========================================
        // VALIDAR EXISTENCIA Y ASIGNACIÓN
        // ==========================================

        if (!cita) {

            await conexion.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'No se encontró una cita asignada a este profesional'
            });

        }

        // ==========================================
        // COMPROBAR ESTADO DE LA CITA
        // ==========================================

        if (cita.estado !== 'programada') {

            await conexion.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'Solamente se pueden registrar atenciones de citas programadas'
            });

        }

        // ==========================================
        // COMPROBAR QUE LA CITA HAYA FINALIZADO
        // ==========================================

        const citaFinalizada = await Atenciones.validarCitaFinalizada(
            conexion,
            cita.fecha,
            cita.hora_inicio,
            cita.duracion_minutos
        );

        if (!citaFinalizada) {

            await conexion.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'No se puede registrar la atención porque todavía no ha terminado la duración programada de la cita'
            });

        }

        // ==========================================
        // REGISTRAR ATENCIÓN
        // ==========================================

        const atencion = await Atenciones.insertarAtencion(
            conexion,
            {
                id_cita: Number(id_cita),
                asistencia,
                diagnostico: diagnostico?.trim() || null,
                notas_evolucion: notas_evolucion?.trim() || null
            }
        );

        // ==========================================
        // REGISTRAR FINALIZACIÓN EN EL HISTORIAL
        // ==========================================

        await Atenciones.registrarFinalizacionHistorial(
            conexion,
            Number(id_cita)
        );

        // ==========================================
        // ACTUALIZAR ESTADO DE LA CITA
        // ==========================================

        const actualizacionExitosa = await Atenciones.finalizarCita(
            conexion,
            Number(id_cita)
        );

        if (!actualizacionExitosa) {

            throw new Error(
                'No fue posible actualizar el estado de la cita'
            );

        }

        // ==========================================
        // CONFIRMAR TRANSACCIÓN
        // ==========================================

        await conexion.query('COMMIT');
        transaccionIniciada = false;

        // ==========================================
        // RESPUESTA EXITOSA
        // ==========================================

        return res.status(201).json({

            mensaje: 'Atención registrada correctamente y cita finalizada',

            atencion

        });

    } catch (error) {

        // ==========================================
        // REVERTIR TRANSACCIÓN SI HAY UN ERROR
        // ==========================================

        if (conexion && transaccionIniciada) {

            try {

                await conexion.query('ROLLBACK');

            } catch (errorRollback) {

                console.error(
                    'Error al revertir la transacción:',
                    errorRollback
                );

            }

            transaccionIniciada = false;

        }

        console.error('Error al registrar atención:', error);

        // ==========================================
        // EVITAR ATENCIONES DUPLICADAS
        // ==========================================

        if (error.code === '23505') {

            return res.status(409).json({
                mensaje: 'Esta cita ya tiene una atención registrada'
            });

        }

        // ==========================================
        // ERROR GENERAL
        // ==========================================

        return res.status(500).json({
            mensaje: 'Error al registrar la atención'
        });

    } finally {

        // ==========================================
        // LIBERAR CONEXIÓN
        // ==========================================

        if (conexion) {
            conexion.release();
        }

    }

};
