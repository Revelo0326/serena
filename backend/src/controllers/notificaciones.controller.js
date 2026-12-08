
import * as Notificaciones from '../models/notificaciones.model.js';

// ==========================================
// CONSULTAR NOTIFICACIONES DEL USUARIO
// AUTENTICADO
// ==========================================

export const consultarNotificaciones = async (req, res) => {

    try {

        const resultado = await Notificaciones.consultarNotificaciones(
            req.usuario.id_usuario
        );

        return res.status(200).json({
            mensaje: 'Notificaciones consultadas correctamente',
            total: resultado.total,
            notificaciones: resultado.notificaciones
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

};

// ==========================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ==========================================

export const marcarNotificacionLeida = async (req, res) => {

    try {

        const { id } = req.params;

        // VALIDAR IDENTIFICADOR

        if (
            !/^[1-9]\d*$/.test(id) ||
            !Number.isSafeInteger(Number(id))
        ) {

            return res.status(400).json({
                mensaje: 'El identificador de la notificación no es válido'
            });

        }

        // ACTUALIZAR NOTIFICACIÓN
        // SOLAMENTE SI PERTENECE AL USUARIO

        const notificacion = await Notificaciones.marcarComoLeida(
            Number(id),
            req.usuario.id_usuario
        );

        // COMPROBAR SI SE ACTUALIZÓ

        if (!notificacion) {

            const consulta = await Notificaciones.buscarNotificacion(
                Number(id),
                req.usuario.id_usuario
            );

            if (!consulta) {

                return res.status(404).json({
                    mensaje: 'No se encontró la notificación'
                });

            }

            if (consulta.leida) {

                return res.status(200).json({
                    mensaje: 'La notificación ya estaba marcada como leída',
                    notificacion: consulta
                });

            }

        }

        // RESPUESTA EXITOSA

        return res.status(200).json({

            mensaje: 'Notificación marcada como leída correctamente',

            notificacion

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

};
