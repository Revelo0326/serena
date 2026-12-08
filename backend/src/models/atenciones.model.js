
import pool from '../config/database.js';

// ==========================================
// OBTENER CONEXIÓN PARA TRANSACCIONES
// ==========================================

export const obtenerConexion = async () => {
    return await pool.connect();
};

// ==========================================
// CONSULTAR ATENCIONES DEL PROFESIONAL
// ==========================================

export const consultarAtenciones = async (idUsuario) => {

    const resultado = await pool.query(
        `SELECT
            a.id_atencion,
            a.id_cita,
            a.asistencia,
            a.diagnostico,
            a.notas_evolucion,
            a.fecha_registro
        FROM atenciones a
        INNER JOIN citas c
            ON a.id_cita = c.id_cita
        INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
        INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
        WHERE p.id_usuario = $1
        ORDER BY a.fecha_registro DESC`,
        [idUsuario]
    );

    return resultado.rows;
};

// ==========================================
// BUSCAR Y BLOQUEAR CITA DEL PROFESIONAL
// ==========================================

export const buscarCitaProfesional = async (
    conexion,
    idCita,
    idUsuario
) => {

    const resultado = await conexion.query(
        `SELECT
            c.id_cita,
            c.estado,
            h.fecha,
            h.hora_inicio,
            h.duracion_minutos
        FROM citas c
        INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
        INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
        WHERE c.id_cita = $1
            AND p.id_usuario = $2
        FOR UPDATE OF c`,
        [
            idCita,
            idUsuario
        ]
    );

    return resultado.rows[0] || null;
};

// ==========================================
// VALIDAR SI LA CITA YA FINALIZÓ
// ==========================================

export const validarCitaFinalizada = async (
    conexion,
    fecha,
    hora,
    duracion
) => {

    const resultado = await conexion.query(
        `SELECT
            (
                $1::date
                + $2::time
                + ($3::integer * INTERVAL '1 minute')
            ) <= LOCALTIMESTAMP AS cita_finalizada`,
        [
            fecha,
            hora,
            duracion
        ]
    );

    return resultado.rows[0].cita_finalizada;
};

// ==========================================
// REGISTRAR ATENCIÓN
// ==========================================

export const insertarAtencion = async (
    conexion,
    datos
) => {

    const resultado = await conexion.query(
        `INSERT INTO atenciones (
            id_cita,
            asistencia,
            diagnostico,
            notas_evolucion,
            fecha_registro
        )
        VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        RETURNING *`,
        [
            datos.id_cita,
            datos.asistencia,
            datos.diagnostico,
            datos.notas_evolucion
        ]
    );

    return resultado.rows[0];
};

// ==========================================
// REGISTRAR FINALIZACIÓN EN EL HISTORIAL
// ==========================================

export const registrarFinalizacionHistorial = async (
    conexion,
    idCita
) => {

    await conexion.query(
        `INSERT INTO historial_citas (
            id_cita,
            accion,
            motivo
        )
        VALUES ($1, 'finalizacion', $2)`,
        [
            idCita,
            'Finalización de la cita y registro de atención por parte del profesional'
        ]
    );

};

// ==========================================
// ACTUALIZAR ESTADO DE LA CITA
// ==========================================

export const finalizarCita = async (
    conexion,
    idCita
) => {

    const resultado = await conexion.query(
        `UPDATE citas
        SET estado = 'finalizada'
        WHERE id_cita = $1
            AND estado = 'programada'
        RETURNING id_cita`,
        [idCita]
    );

    return resultado.rowCount === 1;
};
