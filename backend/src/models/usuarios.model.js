
import pool from '../config/database.js';

// REGISTRAR ESTUDIANTE
export const registrarEstudiante = async (client, datos) => {
    const {
        nombre_completo,
        documento,
        correo_institucional,
        contrasenaHash,
        codigo_estudiantil,
        id_carrera
    } = datos;

    const nuevoUsuario = await client.query(
        `INSERT INTO usuarios (
            nombre_completo,
            documento,
            correo_institucional,
            contrasena,
            rol,
            estado,
            fecha_registro
        )
        VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
        RETURNING id_usuario`,
        [
            nombre_completo,
            documento,
            correo_institucional,
            contrasenaHash,
            'estudiante',
            true
        ]
    );

    const idUsuario = nuevoUsuario.rows[0].id_usuario;

    const nuevoEstudiante = await client.query(
        `INSERT INTO estudiantes (
            id_usuario,
            codigo_estudiantil,
            id_carrera
        )
        VALUES ($1, $2, $3)
        RETURNING id_estudiante`,
        [idUsuario, codigo_estudiantil, id_carrera]
    );

    return {
        id_usuario: idUsuario,
        id_estudiante: nuevoEstudiante.rows[0].id_estudiante
    };
};


// REGISTRAR PROFESIONAL
export const registrarProfesional = async (client, datos) => {
    const {
        nombre_completo,
        documento,
        correo_institucional,
        contrasenaHash,
        tarjeta_profesional
    } = datos;

    const nuevoUsuario = await client.query(
        `INSERT INTO usuarios (
            nombre_completo,
            documento,
            correo_institucional,
            contrasena,
            rol,
            estado,
            fecha_registro
        )
        VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
        RETURNING id_usuario`,
        [
            nombre_completo,
            documento,
            correo_institucional,
            contrasenaHash,
            'profesional',
            true
        ]
    );

    const idUsuario = nuevoUsuario.rows[0].id_usuario;

    const nuevoProfesional = await client.query(
        `INSERT INTO profesionales (
            id_usuario,
            tarjeta_profesional
        )
        VALUES ($1, $2)
        RETURNING id_profesional`,
        [idUsuario, tarjeta_profesional]
    );

    return {
        id_usuario: idUsuario,
        id_profesional: nuevoProfesional.rows[0].id_profesional
    };
};


// BUSCAR USUARIO POR CORREO
export const buscarUsuarioPorCorreo = async (correo) => {
    const resultado = await pool.query(
        `SELECT
            id_usuario,
            nombre_completo,
            correo_institucional,
            contrasena,
            rol,
            estado
        FROM usuarios
        WHERE correo_institucional = $1`,
        [correo]
    );

    return resultado.rows[0] || null;
};
