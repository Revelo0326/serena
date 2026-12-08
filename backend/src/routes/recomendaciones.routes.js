
import express from 'express';

import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    obtenerRecomendaciones,
    crearRecomendacion
} from '../controllers/recomendaciones.controller.js';

const router = express.Router();

// CONSULTAR RECOMENDACIONES
// Pueden consultar estudiantes, profesionales y administradores
router.get(
    '/',
    verificarToken,
    verificarRol('estudiante', 'profesional', 'administrador'),
    obtenerRecomendaciones
);

// REGISTRAR RECOMENDACIÓN
// Solamente pueden hacerlo los profesionales
router.post(
    '/',
    verificarToken,
    verificarRol('profesional'),
    crearRecomendacion
);

export default router;
