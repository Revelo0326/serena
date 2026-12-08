import express from 'express';

import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    obtenerProfesionales,
    obtenerProfesionalesAdministracion,
    editarProfesional,
    actualizarEstadoProfesional
} from '../controllers/profesionales.controller.js';

const router = express.Router();


// ==========================================
// CONSULTAR PROFESIONALES ACTIVOS
// USADO POR ESTUDIANTES Y OTROS MÓDULOS
// ==========================================

router.get(
    '/',
    verificarToken,
    obtenerProfesionales
);


// ==========================================
// CONSULTAR PROFESIONALES PARA ADMINISTRACIÓN
// SOLO ADMINISTRADORES
// ==========================================

router.get(
    '/administracion',
    verificarToken,
    verificarRol('administrador'),
    obtenerProfesionalesAdministracion
);


// ==========================================
// EDITAR DATOS DE UN PROFESIONAL
// SOLO ADMINISTRADORES
// ==========================================

router.put(
    '/:id',
    verificarToken,
    verificarRol('administrador'),
    editarProfesional
);


// ==========================================
// ACTIVAR O DESACTIVAR UN PROFESIONAL
// SOLO ADMINISTRADORES
// ==========================================

router.patch(
    '/:id/estado',
    verificarToken,
    verificarRol('administrador'),
    actualizarEstadoProfesional
);

export default router;