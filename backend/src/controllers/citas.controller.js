import * as Citas from '../models/citas.model.js';

// FORMATEAR FECHAS
const formatearFecha = (fecha) => {
    if (fecha instanceof Date) {
        return fecha.toISOString().split('T')[0];
    }

    return String(fecha).split('T')[0];
};

// ==========================================
// CONSULTAR CITAS REGISTRADAS
// ==========================================

export const consultarCitas = async (req, res) => {
    try {
        const citas = await Citas.consultarTodas(
            req.usuario.rol,
            req.usuario.id_usuario
        );

        const citasFormateadas = citas.map(cita => ({
            ...cita,
            fecha: formatearFecha(cita.fecha)
        }));

        return res.status(200).json({
            mensaje: 'Citas consultadas correctamente',
            total: citasFormateadas.length,
            citas: citasFormateadas
        });

    } catch (error) {
        console.error('Error al consultar citas:', error);

        return res.status(500).json({
            mensaje: 'Error interno al consultar las citas'
        });
    }
};

// ==========================================
// SOLICITAR UNA CITA
// ==========================================

export const solicitarCita = async (req, res) => {
    const { id_horario, motivo_consulta } = req.body;

    if (!id_horario || !Number.isInteger(Number(id_horario)) ||
        Number(id_horario) <= 0) {
        return res.status(400).json({
            mensaje: 'Debe proporcionar un identificador de horario válido'
        });
    }

    if (
        !motivo_consulta ||
        typeof motivo_consulta !== 'string' ||
        !motivo_consulta.trim()
    ) {
        return res.status(400).json({
            mensaje: 'Debe proporcionar el motivo de la consulta'
        });
    }

    let conexion;

    try {
        conexion = await Citas.obtenerConexion();

        await conexion.query('BEGIN');

        const estudiante = await Citas.buscarEstudiante(
            conexion,
            req.usuario.id_usuario
        );

        if (!estudiante) {
            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'No se encontró el registro del estudiante'
            });
        }

        const horario = await Citas.buscarHorarioBloqueado(
            conexion,
            Number(id_horario)
        );
        
        const totalCitasProgramadas = await Citas.contarCitasProgramadas(
            conexion,
            estudiante.id_estudiante
        );

        if (totalCitasProgramadas >= 1) {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'Ya tienes una cita programada. Debes cancelarla o esperar a que finalice antes de solicitar otra.'
            });
        }

        if (!horario) {
            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'El horario solicitado no existe o no está disponible'
            });
        }

        if (horario.estado !== 'disponible') {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'El horario seleccionado ya no está disponible'
            });
        }

        const esFuturo = await Citas.validarHorarioFuturo(
            conexion,
            horario.fecha,
            horario.hora_inicio
        );

        if (!esFuturo) {
            await conexion.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'No se pueden solicitar citas en fechas u horas pasadas'
            });
        }

        const nuevaCita = await Citas.insertarCita(
            conexion,
            {
                id_estudiante: estudiante.id_estudiante,
                id_horario: Number(id_horario),
                motivo_consulta: motivo_consulta.trim()
            }
        );

        await Citas.reservarHorario(
            conexion,
            Number(id_horario)
        );

        const fecha = formatearFecha(horario.fecha);

        await Citas.registrarHistorialCreacion(
            conexion,
            nuevaCita.id_cita,
            fecha,
            horario.hora_inicio
        );

        await Citas.crearNotificacion(
            conexion,
            req.usuario.id_usuario,
            nuevaCita.id_cita,
            'nueva_cita',
            'Cita solicitada correctamente',
            'Tu solicitud de cita ha sido registrada correctamente'
        );

        await conexion.query('COMMIT');

        return res.status(201).json({
            mensaje: 'Cita solicitada correctamente',
            cita: nuevaCita
        });

    } catch (error) {
        if (conexion) {
            await conexion.query('ROLLBACK');
        }

        console.error('Error al solicitar cita:', error);

        return res.status(500).json({
            mensaje: 'Error interno al solicitar la cita'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

// ==========================================
// CANCELAR UNA CITA
// ==========================================

export const cancelarCita = async (req, res) => {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        return res.status(400).json({
            mensaje: 'Debe proporcionar un identificador de cita válido'
        });
    }

    let conexion;

    try {
        conexion = await Citas.obtenerConexion();

        await conexion.query('BEGIN');

        const cita = await Citas.buscarCitaParaCancelar(
            conexion,
            Number(id)
        );

        if (!cita) {
            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'La cita solicitada no existe'
            });
        }

        if (Number(cita.id_usuario_estudiante) !==
            Number(req.usuario.id_usuario)) {
            await conexion.query('ROLLBACK');

            return res.status(403).json({
                mensaje: 'No tienes permiso para cancelar esta cita'
            });
        }

        if (cita.estado !== 'programada') {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'Solo se pueden cancelar citas programadas'
            });
        }
        // VERIFICAR QUE LA FECHA Y HORA DE LA CITA NO HAYAN PASADO

        const esFuturo = await Citas.validarHorarioFuturo(
            conexion,
            cita.fecha,
            cita.hora_inicio
        );

        if (!esFuturo) {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'No se pueden cancelar citas cuya fecha y hora ya hayan pasado'
            });
        }
        await Citas.actualizarEstadoCita(
            conexion,
            Number(id),
            'cancelada'
        );

        await Citas.liberarHorario(
            conexion,
            cita.id_horario
        );

        const fecha = formatearFecha(cita.fecha);

        await Citas.registrarHistorialCancelacion(
            conexion,
            Number(id),
            fecha,
            cita.hora_inicio
        );

        await Citas.crearNotificacion(
            conexion,
            cita.id_usuario_profesional,
            Number(id),
            'cita_cancelada',
            'Cita cancelada',
            'El estudiante ha cancelado la cita programada'
        );

        await conexion.query('COMMIT');

        return res.status(200).json({
            mensaje: 'Cita cancelada correctamente'
        });

    } catch (error) {
        if (conexion) {
            await conexion.query('ROLLBACK');
        }

        console.error('Error al cancelar cita:', error);

        return res.status(500).json({
            mensaje: 'Error interno al cancelar la cita'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

// ==========================================
// REPROGRAMAR UNA CITA
// ==========================================

export const reprogramarCita = async (req, res) => {
    const { id } = req.params;
    const { id_horario } = req.body;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        return res.status(400).json({
            mensaje: 'Debe proporcionar un identificador de cita válido'
        });
    }

    if (
        !id_horario ||
        !Number.isInteger(Number(id_horario)) ||
        Number(id_horario) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'Debe proporcionar un identificador de horario válido'
        });
    }

    let conexion;

    try {
        conexion = await Citas.obtenerConexion();

        await conexion.query('BEGIN');

        const cita = await Citas.buscarCitaParaReprogramar(
            conexion,
            Number(id)
        );

        if (!cita) {
            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'La cita solicitada no existe'
            });
        }

        if (Number(cita.id_usuario) !==
            Number(req.usuario.id_usuario)) {
            await conexion.query('ROLLBACK');

            return res.status(403).json({
                mensaje: 'No tienes permiso para reprogramar esta cita'
            });
        }

        if (cita.estado !== 'programada') {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'Solo se pueden reprogramar citas programadas'
            });
        }

        if (Number(cita.id_horario) === Number(id_horario)) {
            await conexion.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'Debes seleccionar un horario diferente al actual'
            });
        }

        const nuevoHorario = await Citas.buscarNuevoHorario(
            conexion,
            Number(id_horario)
        );

        if (!nuevoHorario) {
            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'El nuevo horario no existe o no está disponible'
            });
        }

        if (
            Number(nuevoHorario.id_profesional) !==
            Number(cita.id_profesional)
        ) {
            await conexion.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'La reprogramación debe realizarse con el mismo profesional'
            });
        }

        if (nuevoHorario.estado !== 'disponible') {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'El nuevo horario ya no está disponible'
            });
        }

        const esFuturo = await Citas.validarHorarioFuturo(
            conexion,
            nuevoHorario.fecha,
            nuevoHorario.hora_inicio
        );

        if (!esFuturo) {
            await conexion.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'No se pueden seleccionar fechas u horas pasadas'
            });
        }

        const horarioAnteriorLiberado =
            await Citas.liberarHorarioAnterior(
                conexion,
                cita.id_horario
            );

        if (!horarioAnteriorLiberado) {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'No fue posible liberar el horario anterior'
            });
        }

        const nuevoHorarioReservado =
            await Citas.reservarNuevoHorario(
                conexion,
                Number(id_horario)
            );

        if (!nuevoHorarioReservado) {
            await conexion.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'No fue posible reservar el nuevo horario'
            });
        }

        await Citas.actualizarHorarioCita(
            conexion,
            Number(id_horario),
            Number(id)
        );

        await Citas.registrarHistorialReprogramacion(
            conexion,
            {
                id_cita: Number(id),
                fecha_anterior: formatearFecha(cita.fecha_anterior),
                hora_anterior: cita.hora_anterior,
                fecha_nueva: formatearFecha(nuevoHorario.fecha),
                hora_nueva: nuevoHorario.hora_inicio
            }
        );

        await Citas.crearNotificacion(
            conexion,
            cita.id_usuario_profesional,
            Number(id),
            'cita_reprogramada',
            'Cita reprogramada',
            `El estudiante ha reprogramado la cita para el día ${formatearFecha(nuevoHorario.fecha)} a las ${nuevoHorario.hora_inicio}`
        );

        await conexion.query('COMMIT');

        return res.status(200).json({
            mensaje: 'Cita reprogramada correctamente'
        });

    } catch (error) {
        if (conexion) {
            await conexion.query('ROLLBACK');
        }

        console.error('Error al reprogramar cita:', error);

        return res.status(500).json({
            mensaje: 'Error interno al reprogramar la cita'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};
