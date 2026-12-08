
import express from 'express';
import verificarToken from '../middlewares/auth.middleware.js';

import {
    consultarNotificaciones,
    marcarNotificacionLeida
} from '../controllers/notificaciones.controller.js';

const router = express.Router();

// ==========================================
// CONSULTAR NOTIFICACIONES DEL USUARIO
// AUTENTICADO
// ==========================================

router.get(
    '/',
    verificarToken,
    consultarNotificaciones
);

// ==========================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ==========================================

router.patch(
    '/:id/leida',
    verificarToken,
    marcarNotificacionLeida
);

export default router;
