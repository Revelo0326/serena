import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { enviarCodigoRecuperacionCorreo } from '../services/mailService.js';

const router = express.Router();

function generarCodigo6Digitos() {
    return crypto.randomInt(100000, 1000000).toString();
}

// 1. SOLICITAR CÓDIGO AL CORREO
router.post('/solicitar', async (req, res) => {
    try {
        const correo = (req.body.correo_institucional || '').trim().toLowerCase();

        if (!correo) {
            return res.status(400).json({ message: 'El correo institucional es obligatorio.' });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, nombre_completo, correo_institucional
             FROM usuarios
             WHERE LOWER(correo_institucional) = $1`,
            [correo]
        );

        if (resultado.rows.length === 0) {
            return res.json({
                ok: true,
                message: 'Si el correo está registrado, recibirás un código de verificación.'
            });
        }

        const usuario = resultado.rows[0];
        const codigo = generarCodigo6Digitos();
        const minutosExpiracion = Number(process.env.RESET_CODE_EXPIRES_MINUTES || 10);
        const expiraEn = new Date(Date.now() + minutosExpiracion * 60 * 1000);
        const codigoHash = await bcrypt.hash(codigo, 10);

        await pool.query(
            `UPDATE usuarios
             SET reset_code_hash = $1,
                 reset_code_expires = $2
             WHERE id_usuario = $3`,
            [codigoHash, expiraEn, usuario.id_usuario]
        );

        await enviarCodigoRecuperacionCorreo({
            destinatario: usuario.correo_institucional,
            nombre: usuario.nombre_completo,
            codigo,
            minutosExpiracion
        });

        return res.json({
            ok: true,
            message: 'Código enviado correctamente al correo.'
        });
    } catch (error) {
        console.error('Error al solicitar código de recuperación:', error);
        return res.status(500).json({ message: 'Error interno al enviar el código.' });
    }
});

// 2. VERIFICAR CÓDIGO INGRESADO
router.post('/verificar', async (req, res) => {
    try {
        const correo = (req.body.correo_institucional || '').trim().toLowerCase();
        const codigo = (req.body.codigo || '').trim();

        if (!correo || !codigo) {
            return res.status(400).json({ message: 'Correo y código son obligatorios.' });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, reset_code_hash, reset_code_expires
             FROM usuarios
             WHERE LOWER(correo_institucional) = $1`,
            [correo]
        );

        if (resultado.rows.length === 0) {
            return res.status(400).json({ message: 'Código inválido o vencido.' });
        }

        const usuario = resultado.rows[0];

        if (!usuario.reset_code_hash || !usuario.reset_code_expires) {
            return res.status(400).json({ message: 'No hay una solicitud activa. Solicita un nuevo código.' });
        }

        if (new Date(usuario.reset_code_expires) < new Date()) {
            return res.status(400).json({ message: 'El código ha expirado. Solicita uno nuevo.' });
        }

        const esValido = await bcrypt.compare(codigo, usuario.reset_code_hash);
        if (!esValido) {
            return res.status(400).json({ message: 'El código ingresado es incorrecto.' });
        }

        return res.json({ ok: true, message: 'Código verificado correctamente.' });
    } catch (error) {
        console.error('Error al verificar código:', error);
        return res.status(500).json({ message: 'Error interno al verificar el código.' });
    }
});

// 3. RESTABLECER CONTRASEÑA
router.post('/restablecer', async (req, res) => {
    try {
        const correo = (req.body.correo_institucional || '').trim().toLowerCase();
        const codigo = (req.body.codigo || '').trim();
        const nuevaContrasena = req.body.nueva_contrasena || '';

        if (!correo || !codigo || !nuevaContrasena) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
        }

        if (nuevaContrasena.length < 8) {
            return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres.' });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, reset_code_hash, reset_code_expires
             FROM usuarios
             WHERE LOWER(correo_institucional) = $1`,
            [correo]
        );

        if (resultado.rows.length === 0) {
            return res.status(400).json({ message: 'Solicitud inválida.' });
        }

        const usuario = resultado.rows[0];

        if (
            !usuario.reset_code_hash ||
            !usuario.reset_code_expires ||
            new Date(usuario.reset_code_expires) < new Date()
        ) {
            return res.status(400).json({ message: 'El código ha expirado. Solicita uno nuevo.' });
        }

        const esValido = await bcrypt.compare(codigo, usuario.reset_code_hash);
        if (!esValido) {
            return res.status(400).json({ message: 'El código ingresado es incorrecto.' });
        }

        const contrasenaHasheada = await bcrypt.hash(nuevaContrasena, 10);

        await pool.query(
            `UPDATE usuarios
             SET contrasena = $1,
                 reset_code_hash = NULL,
                 reset_code_expires = NULL
             WHERE id_usuario = $2`,
            [contrasenaHasheada, usuario.id_usuario]
        );

        return res.json({ ok: true, message: 'Contraseña actualizada con éxito.' });
    } catch (error) {
        console.error('Error al restablecer contraseña:', error);
        return res.status(500).json({ message: 'Error interno al actualizar la contraseña.' });
    }
});

export default router;