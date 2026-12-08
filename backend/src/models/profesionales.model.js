import pool from '../config/database.js';

// ==========================================
// CONSULTAR PROFESIONALES ACTIVOS
// USADO POR EL MÓDULO DE ESTUDIANTES
// ==========================================

export const consultarTodos = async () => {
    const resultado = await pool.query(`
        SELECT
            p.id_profesional,
            u.nombre_completo,
            u.correo_institucional,
            p.tarjeta_profesional,
            COALESCE(
                STRING_AGG(
                    DISTINCT e.nombre_especialidad,
                    ', '
                ),
                'Sin especialidad registrada'
            ) AS especialidades
        FROM profesionales p
        INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
        LEFT JOIN profesionales_especialidades pe
            ON p.id_profesional = pe.id_profesional
        LEFT JOIN especialidades e
            ON pe.id_especialidad = e.id_especialidad
        WHERE u.estado = TRUE
        GROUP BY
            p.id_profesional,
            u.nombre_completo,
            u.correo_institucional,
            p.tarjeta_profesional
        ORDER BY u.nombre_completo ASC
    `);

    return resultado.rows;
};


// ==========================================
// CONSULTAR TODOS LOS PROFESIONALES
// USADO POR EL MÓDULO DE ADMINISTRACIÓN
// INCLUYE CUENTAS ACTIVAS E INACTIVAS
// ==========================================

export const consultarTodosAdministracion = async () => {
    const resultado = await pool.query(`
        SELECT
            p.id_profesional,
            u.id_usuario,
            u.nombre_completo,
            u.documento,
            u.correo_institucional,
            p.tarjeta_profesional,
            u.estado
        FROM profesionales p
        INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
        ORDER BY u.nombre_completo ASC
    `);

    return resultado.rows;
};


// ==========================================
// ACTUALIZAR DATOS DE UN PROFESIONAL
// ==========================================

export const actualizarProfesional = async (id, datos) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const profesional = await client.query(`
            SELECT id_usuario
            FROM profesionales
            WHERE id_profesional = $1
            FOR UPDATE
        `, [id]);

        if (profesional.rowCount === 0) {
            await client.query('ROLLBACK');
            return false;
        }

        const idUsuario = profesional.rows[0].id_usuario;

        await client.query(`
            UPDATE usuarios
            SET
                nombre_completo = $1,
                documento = $2,
                correo_institucional = $3
            WHERE id_usuario = $4
        `, [
            datos.nombre_completo,
            datos.documento,
            datos.correo_institucional,
            idUsuario
        ]);

        await client.query(`
            UPDATE profesionales
            SET tarjeta_profesional = $1
            WHERE id_profesional = $2
        `, [
            datos.tarjeta_profesional,
            id
        ]);

        await client.query('COMMIT');

        return true;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


// ==========================================
// CAMBIAR ESTADO DE UN PROFESIONAL
// ACTIVAR O DESACTIVAR CUENTA
// ==========================================

export const cambiarEstadoProfesional = async (id, estado) => {
    const resultado = await pool.query(`
        UPDATE usuarios u
        SET estado = $1
        FROM profesionales p
        WHERE p.id_profesional = $2
          AND p.id_usuario = u.id_usuario
        RETURNING u.id_usuario
    `, [estado, id]);

    return resultado.rowCount > 0;
};