
import express from 'express';

import {
    obtenerCarreras
} from '../controllers/carreras.controller.js';

const router = express.Router();

// CONSULTAR TODAS LAS CARRERAS
router.get('/', obtenerCarreras);

export default router;
