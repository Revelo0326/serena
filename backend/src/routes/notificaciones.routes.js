
import express from 'express';
import pool from '../config/database.js';
import verificarToken from '../middlewares/auth.middleware.js';

const router = express.Router();


// ==========================================
// CONSULTAR NOTIFICACIONES DEL USUARIO
// AUTENTICADO
// ==========================================

router.get('/', verificarToken, async (req, res) => {

    try {

        const resultado = await pool.query(
            `SELECT
                id_notificacion,
                id_cita,
                tipo,
                titulo,
                mensaje,
                leida,
                fecha_creacion
            FROM notificaciones
            WHERE id_usuario = $1
            ORDER BY fecha_creacion DESC`,
            [req.usuario.id_usuario]
        );

        return res.status(200).json({
            mensaje: 'Notificaciones consultadas correctamente',
            total: resultado.rowCount,
            notificaciones: resultado.rows
        });

    } catch (error) {

        console.error(
            'Error al consultar notificaciones:',
            error
        );

        return res.status(500).json({
            mensaje: 'Error al consultar las notificaciones'
        });

    }

});


// ==========================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ==========================================

router.patch(
    '/:id/leida',
    verificarToken,
    async (req, res) => {

        try {

            const { id } = req.params;


            // ==========================================
            // VALIDAR IDENTIFICADOR
            // ==========================================

            if (
                !/^[1-9]\d*$/.test(id) ||
                !Number.isSafeInteger(Number(id))
            ) {

                return res.status(400).json({
                    mensaje: 'El identificador de la notificación no es válido'
                });

            }


            // ==========================================
            // ACTUALIZAR NOTIFICACIÓN
            // SOLAMENTE SI PERTENECE AL USUARIO
            // ==========================================

            const resultado = await pool.query(
                `UPDATE notificaciones
                SET leida = TRUE
                WHERE id_notificacion = $1
                    AND id_usuario = $2
                    AND leida = FALSE
                RETURNING
                    id_notificacion,
                    leida`,
                [
                    Number(id),
                    req.usuario.id_usuario
                ]
            );


            // ==========================================
            // COMPROBAR SI SE ACTUALIZÓ
            // ==========================================

            if (resultado.rows.length === 0) {

                const consulta = await pool.query(
                    `SELECT
                        id_notificacion,
                        leida
                    FROM notificaciones
                    WHERE id_notificacion = $1
                        AND id_usuario = $2`,
                    [
                        Number(id),
                        req.usuario.id_usuario
                    ]
                );


                if (consulta.rows.length === 0) {

                    return res.status(404).json({
                        mensaje: 'No se encontró la notificación'
                    });

                }


                if (consulta.rows[0].leida) {

                    return res.status(200).json({
                        mensaje: 'La notificación ya estaba marcada como leída',
                        notificacion: consulta.rows[0]
                    });

                }

            }


            // ==========================================
            // RESPUESTA EXITOSA
            // ==========================================

            return res.status(200).json({

                mensaje: 'Notificación marcada como leída correctamente',

                notificacion: resultado.rows[0]

            });

        } catch (error) {

            console.error(
                'Error al marcar la notificación:',
                error
            );

            return res.status(500).json({
                mensaje: 'Error al marcar la notificación como leída'
            });

        }

    }
);

// ==========================================
// MARCAR TODAS LAS NOTIFICACIONES COMO LEÍDAS
// ==========================================

router.patch('/leer-todas', verificarToken, async (req, res) => {

    try {

        const resultado = await pool.query(
            `UPDATE notificaciones
            SET leida = TRUE
            WHERE id_usuario = $1
                AND leida = FALSE
            RETURNING id_notificacion`,
            [req.usuario.id_usuario]
        );

        return res.status(200).json({
            mensaje: 'Notificaciones actualizadas correctamente',
            total_actualizadas: resultado.rowCount
        });

    } catch (error) {

        console.error(
            'Error al marcar todas las notificaciones como leídas:',
            error
        );

        return res.status(500).json({
            mensaje: 'Error al actualizar las notificaciones'
        });

    }

});

export default router;
