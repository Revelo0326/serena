
import express from 'express';
import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    consultarAtenciones,
    registrarAtencion
} from '../controllers/atenciones.controller.js';

const router = express.Router();

// ==========================================
// CONSULTAR ATENCIONES DEL PROFESIONAL
// ==========================================

router.get(
    '/',
    verificarToken,
    verificarRol('profesional'),
    consultarAtenciones
);

// ==========================================
// REGISTRAR ATENCIÓN
// SOLAMENTE PROFESIONALES
// ==========================================

router.post(
    '/',
    verificarToken,
    verificarRol('profesional'),
    registrarAtencion
);

export default router;
