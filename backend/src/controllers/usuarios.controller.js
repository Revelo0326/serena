
import pool from '../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import {
    registrarEstudiante as crearEstudiante,
    registrarProfesional as crearProfesional,
    buscarUsuarioPorCorreo
} from '../models/usuarios.model.js';


// REGISTRAR ESTUDIANTE
export const registroEstudiante = async (req, res) => {

    let client;
    let transaccionIniciada = false;

    try {

        const {
            nombre_completo,
            documento,
            codigo_estudiantil,
            id_carrera,
            correo_institucional,
            contrasena
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre_completo?.trim() ||
            !documento?.trim() ||
            !codigo_estudiantil?.trim() ||
            !id_carrera ||
            !correo_institucional?.trim() ||
            !contrasena
        ) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        // Validar carrera
        const carreraId = Number(id_carrera);

        if (!Number.isInteger(carreraId) || carreraId <= 0) {
            return res.status(400).json({
                mensaje: 'La carrera seleccionada no es válida'
            });
        }

        // Validar contraseña
        if (contrasena.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        // Cifrar contraseña
        const contrasenaHash = await bcrypt.hash(contrasena, 10);

        // Normalizar datos
        const datos = {
            nombre_completo: nombre_completo.trim(),
            documento: documento.trim(),
            codigo_estudiantil: codigo_estudiantil.trim(),
            correo_institucional: correo_institucional.trim().toLowerCase(),
            contrasenaHash,
            id_carrera: carreraId
        };

        // Iniciar transacción
        client = await pool.connect();

        await client.query('BEGIN');
        transaccionIniciada = true;

        // Crear estudiante mediante el modelo
        const estudiante = await crearEstudiante(client, datos);

        await client.query('COMMIT');
        transaccionIniciada = false;

        return res.status(201).json({
            mensaje: 'Estudiante registrado correctamente',
            estudiante: {
                id_estudiante: estudiante.id_estudiante,
                id_usuario: estudiante.id_usuario,
                nombre_completo: datos.nombre_completo,
                codigo_estudiantil: datos.codigo_estudiantil,
                correo_institucional: datos.correo_institucional,
                id_carrera: carreraId,
                rol: 'estudiante'
            }
        });

    } catch (error) {

        if (client && transaccionIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error('Error al revertir transacción:', errorRollback.message);
            }
        }

        console.error('Error al registrar estudiante:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El documento, correo o código estudiantil ya está registrado'
            });
        }

        if (error.code === '23503') {
            return res.status(400).json({
                mensaje: 'La carrera seleccionada no existe'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al registrar el estudiante'
        });

    } finally {

        if (client) {
            client.release();
        }

    }
};


// REGISTRAR PROFESIONAL
export const registroProfesional = async (req, res) => {

    let client;
    let transaccionIniciada = false;

    try {

        const {
            nombre_completo,
            documento,
            correo_institucional,
            contrasena,
            tarjeta_profesional
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre_completo?.trim() ||
            !documento?.trim() ||
            !correo_institucional?.trim() ||
            !contrasena ||
            !tarjeta_profesional?.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Los datos personales, la contraseña y la tarjeta profesional son obligatorios'
            });
        }

        // Validar contraseña
        if (contrasena.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        // Cifrar contraseña
        const contrasenaHash = await bcrypt.hash(contrasena, 10);

        // Normalizar datos
        const datos = {
            nombre_completo: nombre_completo.trim(),
            documento: documento.trim(),
            correo_institucional: correo_institucional.trim().toLowerCase(),
            contrasenaHash,
            tarjeta_profesional: tarjeta_profesional.trim()
        };

        // Iniciar transacción
        client = await pool.connect();

        await client.query('BEGIN');
        transaccionIniciada = true;

        // Crear profesional mediante el modelo
        const profesional = await crearProfesional(client, datos);

        await client.query('COMMIT');
        transaccionIniciada = false;

        return res.status(201).json({
            mensaje: 'Profesional registrado correctamente',
            profesional: {
                id_profesional: profesional.id_profesional,
                id_usuario: profesional.id_usuario,
                nombre_completo: datos.nombre_completo,
                correo_institucional: datos.correo_institucional,
                tarjeta_profesional: datos.tarjeta_profesional,
                rol: 'profesional'
            }
        });

    } catch (error) {

        if (client && transaccionIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error('Error al revertir transacción:', errorRollback.message);
            }
        }

        console.error('Error al registrar profesional:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El documento, correo o tarjeta profesional ya está registrado'
            });
        }

        if (error.code === '23503') {
            return res.status(400).json({
                mensaje: 'No se pudo relacionar la información del profesional'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al registrar el profesional'
        });

    } finally {

        if (client) {
            client.release();
        }

    }
};


// INICIAR SESIÓN
export const iniciarSesion = async (req, res) => {

    try {

        const { correo_institucional, contrasena } = req.body;

        // Validar campos
        if (!correo_institucional?.trim() || !contrasena) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        // Buscar usuario mediante el modelo
        const usuario = await buscarUsuarioPorCorreo(
            correo_institucional.trim().toLowerCase()
        );

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Verificar contraseña
        const contrasenaValida = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!contrasenaValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Verificar estado
        if (!usuario.estado) {
            return res.status(403).json({
                mensaje: 'La cuenta se encuentra desactivada'
            });
        }

        // Generar token
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '8h'
            }
        );

        return res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_completo: usuario.nombre_completo,
                correo_institucional: usuario.correo_institucional,
                rol: usuario.rol
            }
        });

    } catch (error) {

        console.error('Error al iniciar sesión:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });

    }
};


// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
export const consultarPerfil = async (req, res) => {

    try {

        const idUsuario = req.usuario.id_usuario;
        const rol = req.usuario.rol;

        let usuario = {
            id_usuario: idUsuario,
            rol
        };

        // Si es profesional, consultar su identificador profesional
        if (rol === 'profesional') {

            const resultado = await pool.query(
                `SELECT id_profesional
                 FROM profesionales
                 WHERE id_usuario = $1`,
                [idUsuario]
            );

            if (resultado.rows.length === 0) {
                return res.status(404).json({
                    mensaje: 'No se encontró el registro del profesional'
                });
            }

            usuario.id_profesional = resultado.rows[0].id_profesional;

        }

        return res.json({
            mensaje: 'Perfil consultado correctamente',
            usuario
        });

    } catch (error) {

        console.error('Error al consultar el perfil:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar el perfil'
        });

    }

};
