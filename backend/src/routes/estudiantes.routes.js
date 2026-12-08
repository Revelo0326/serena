import express from 'express';

import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    obtenerEstudiantes
} from '../controllers/estudiantes.controller.js';

const router = express.Router();

// CONSULTAR TODOS LOS ESTUDIANTES
// Acceso exclusivo para administradores
router.get(
    '/',
    verificarToken,
    verificarRol('administrador'),
    obtenerEstudiantes
);

export default router;
