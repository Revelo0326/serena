
import pool from '../config/database.js';

// ==========================================
// CONSULTAR HORARIOS DISPONIBLES
// ==========================================

export const consultarDisponibles = async (idProfesional = null) => {

    const resultado = await pool.query(
        `
        SELECT
            h.id_horario,
            h.id_profesional,
            u.nombre_completo AS nombre_profesional,
            h.fecha,
            h.hora_inicio,
            h.duracion_minutos,
            h.estado
        FROM horarios_disponibles h
        INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
        INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
        WHERE h.estado = 'disponible'
          AND (
                h.fecha > CURRENT_DATE
                OR (
                    h.fecha = CURRENT_DATE
                    AND h.hora_inicio > LOCALTIME
                )
          )
          AND u.estado = TRUE
          AND ($1::INTEGER IS NULL OR h.id_profesional = $1)
        ORDER BY h.fecha ASC, h.hora_inicio ASC
        `,
        [idProfesional]
    );

    return resultado.rows;
};

// ==========================================
// CONSULTAR HORARIOS VIGENTES DEL PROFESIONAL
// ==========================================

export const consultarHorariosProfesional = async (idProfesional) => {

    const resultado = await pool.query(
        `
        SELECT
            id_horario,
            id_profesional,
            fecha,
            hora_inicio,
            duracion_minutos,
            estado
        FROM horarios_disponibles
        WHERE id_profesional = $1
          AND (
                fecha > CURRENT_DATE
                OR (
                    fecha = CURRENT_DATE
                    AND hora_inicio > LOCALTIME
                )
          )
          AND estado IN ('disponible', 'bloqueado')
        ORDER BY fecha ASC, hora_inicio ASC
        `,
        [idProfesional]
    );

    return resultado.rows;
};

// ==========================================
// CONSULTAR FECHA ACTUAL
// ==========================================

export const consultarFechaActual = async () => {

    const resultado = await pool.query(
        `
        SELECT CURRENT_DATE AS fecha_actual
        `
    );

    return resultado.rows[0].fecha_actual;
};

// ==========================================
// BUSCAR PROFESIONAL POR USUARIO
// ==========================================

export const buscarProfesionalPorUsuario = async (idUsuario) => {

    const resultado = await pool.query(
        `
        SELECT p.id_profesional
        FROM profesionales p
        INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
        WHERE p.id_usuario = $1
          AND u.estado = TRUE
        `,
        [idUsuario]
    );

    return resultado.rows[0] || null;
};

// ==========================================
// REGISTRAR NUEVO HORARIO
// ==========================================

export const registrarHorario = async (datos) => {

    const {
        id_profesional,
        fecha,
        hora_inicio,
        duracion_minutos
    } = datos;

    const resultado = await pool.query(
        `
        INSERT INTO horarios_disponibles (
            id_profesional,
            fecha,
            hora_inicio,
            duracion_minutos,
            estado
        )
        VALUES ($1, $2, $3, $4, 'disponible')
        RETURNING *
        `,
        [
            id_profesional,
            fecha,
            hora_inicio,
            duracion_minutos
        ]
    );

    return resultado.rows[0];
};

// ==========================================
// CAMBIAR ESTADO DE UN HORARIO
// ==========================================

export const cambiarEstadoHorario = async (
    idHorario,
    idProfesional,
    nuevoEstado
) => {

    const resultado = await pool.query(
        `
        UPDATE horarios_disponibles
        SET estado = $3
        WHERE id_horario = $1
          AND id_profesional = $2
          AND estado IN ('disponible', 'bloqueado')
        RETURNING *
        `,
        [
            idHorario,
            idProfesional,
            nuevoEstado
        ]
    );

    return resultado.rows[0] || null;
};
