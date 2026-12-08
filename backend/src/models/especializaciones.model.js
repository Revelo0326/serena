
import pool from '../config/database.js';

// CONSULTAR TODAS LAS ESPECIALIDADES
export const consultarEspecialidades = async () => {
    const resultado = await pool.query(`
        SELECT
            id_especialidad,
            nombre_especialidad
        FROM especialidades
        ORDER BY nombre_especialidad ASC
    `);

    return resultado.rows;
};
