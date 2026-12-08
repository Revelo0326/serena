
import express from 'express';

import {
    obtenerEspecialidades
} from '../controllers/especializaciones.controller.js';

const router = express.Router();

// CONSULTAR TODAS LAS ESPECIALIDADES
router.get('/', obtenerEspecialidades);

export default router;
