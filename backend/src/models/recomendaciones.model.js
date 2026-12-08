
import pool from '../config/database.js';

// CONSULTAR RECOMENDACIONES SEGÚN EL ROL
export const consultarRecomendaciones = async (rol, idUsuario) => {

    let consulta = `
        SELECT
            r.id_recomendacion,
            r.id_atencion,
            r.descripcion,
            r.fecha_registro,
            c.id_cita,
            u_estudiante.nombre_completo AS nombre_estudiante,
            u_profesional.nombre_completo AS nombre_profesional
        FROM recomendaciones r
        INNER JOIN atenciones a
            ON r.id_atencion = a.id_atencion
        INNER JOIN citas c
            ON a.id_cita = c.id_cita
        INNER JOIN estudiantes e
            ON c.id_estudiante = e.id_estudiante
        INNER JOIN usuarios u_estudiante
            ON e.id_usuario = u_estudiante.id_usuario
        INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
        INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
        INNER JOIN usuarios u_profesional
            ON p.id_usuario = u_profesional.id_usuario
    `;

    const parametros = [];

    if (rol === 'estudiante') {
        consulta += `
            WHERE e.id_usuario = $1
        `;

        parametros.push(idUsuario);

    } else if (rol === 'profesional') {
        consulta += `
            WHERE p.id_usuario = $1
        `;

        parametros.push(idUsuario);
    }

    consulta += `
        ORDER BY r.fecha_registro DESC
    `;

    const resultado = await pool.query(consulta, parametros);

    return resultado.rows;
};

// BUSCAR ATENCIÓN PERTENECIENTE AL PROFESIONAL
export const buscarAtencionProfesional = async (
    idAtencion,
    idUsuario
) => {

    const resultado = await pool.query(
        `SELECT a.id_atencion
         FROM atenciones a
         INNER JOIN citas c
            ON a.id_cita = c.id_cita
         INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
         INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
         WHERE a.id_atencion = $1
           AND p.id_usuario = $2
         LIMIT 1`,
        [idAtencion, idUsuario]
    );

    return resultado.rows[0] || null;
};

// REGISTRAR RECOMENDACIÓN
export const registrarRecomendacion = async (datos) => {

    const resultado = await pool.query(
        `INSERT INTO recomendaciones (
            id_atencion,
            descripcion
        )
        VALUES ($1, $2)
        RETURNING *`,
        [
            datos.id_atencion,
            datos.descripcion
        ]
    );

    return resultado.rows[0];
};
