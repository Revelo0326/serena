
import pool from '../config/database.js';

// CONSULTAR TODOS LOS ESTUDIANTES
export const consultarTodos = async () => {
    const resultado = await pool.query(`
        SELECT
            e.id_estudiante,
            u.nombre_completo,
            u.documento,
            u.correo_institucional,
            e.codigo_estudiantil,
            c.nombre_carrera
        FROM estudiantes e
        INNER JOIN usuarios u
            ON e.id_usuario = u.id_usuario
        INNER JOIN carreras c
            ON e.id_carrera = c.id_carrera
        ORDER BY u.nombre_completo ASC
    `);

    return resultado.rows;
};
