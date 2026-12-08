
import pool from '../config/database.js';

// CONSULTAR TODAS LAS CARRERAS
export const consultarCarreras = async () => {
    const resultado = await pool.query(`
        SELECT
            id_carrera,
            nombre_carrera
        FROM carreras
        ORDER BY nombre_carrera ASC
    `);

    return resultado.rows;
};
