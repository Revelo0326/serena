
import express from 'express';

import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    obtenerHorarios,
    obtenerMisHorarios,
    crearHorario,
    actualizarEstadoHorario
} from '../controllers/horarios.controller.js';

const router = express.Router();

// ==========================================
// CONSULTAR HORARIOS DISPONIBLES
// ==========================================

router.get(
    '/',
    verificarToken,
    obtenerHorarios
);

// ==========================================
// CONSULTAR HORARIOS DEL PROFESIONAL
// Disponibles y bloqueados
// ==========================================

router.get(
    '/mis-horarios',
    verificarToken,
    verificarRol('profesional'),
    obtenerMisHorarios
);

// ==========================================
// REGISTRAR HORARIOS
// ==========================================

router.post(
    '/',
    verificarToken,
    verificarRol('profesional'),
    crearHorario
);

// ==========================================
// BLOQUEAR O HABILITAR HORARIO
// ==========================================

router.patch(
    '/:id/estado',
    verificarToken,
    verificarRol('profesional'),
    actualizarEstadoHorario
);

export default router;
