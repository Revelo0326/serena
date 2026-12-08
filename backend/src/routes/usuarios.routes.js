import express from 'express';

import verificarToken from '../middlewares/auth.middleware.js';
import verificarRol from '../middlewares/rol.middleware.js';

import {
    registroEstudiante,
    registroProfesional,
    iniciarSesion,
    consultarPerfil
} from '../controllers/usuarios.controller.js';

const router = express.Router();


// COMPROBAR QUE LA RUTA FUNCIONA
router.get('/', (req, res) => {

    res.json({
        mensaje: 'Ruta de usuarios funcionando correctamente'
    });

});


// REGISTRAR ESTUDIANTE
router.post(
    '/registro-estudiante',
    registroEstudiante
);


// REGISTRAR PROFESIONAL
// Solamente los administradores pueden registrar profesionales
router.post(
    '/registro-profesional',
    verificarToken,
    verificarRol('administrador'),
    registroProfesional
);


// INICIAR SESIÓN
router.post(
    '/login',
    iniciarSesion
);


// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
router.get(
    '/perfil',
    verificarToken,
    consultarPerfil
);


export default router;
