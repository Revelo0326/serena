import express from 'express';
import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    consultarCitas,
    solicitarCita,
    cancelarCita,
    reprogramarCita
} from '../controllers/citas.controller.js';

const router = express.Router();

// ==========================================
// CONSULTAR CITAS REGISTRADAS
// ==========================================

router.get(
    '/',
    verificarToken,
    verificarRol('estudiante', 'profesional', 'administrador'),
    consultarCitas
);

// ==========================================
// SOLICITAR UNA CITA
// ==========================================

router.post(
    '/',
    verificarToken,
    verificarRol('estudiante'),
    solicitarCita
);

// ==========================================
// CANCELAR UNA CITA
// ==========================================

router.patch(
    '/:id/cancelar',
    verificarToken,
    verificarRol('estudiante'),
    cancelarCita
);

// ==========================================
// REPROGRAMAR UNA CITA
// ==========================================

router.patch(
    '/:id/reprogramar',
    verificarToken,
    verificarRol('estudiante'),
    reprogramarCita
);

export default router;
