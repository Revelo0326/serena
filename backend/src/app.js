
import express from 'express';
import cors from 'cors';
import pool from './config/database.js';


import estudiantesRoutes from './routes/estudiantes.routes.js';
import profesionalesRoutes from './routes/profesionales.routes.js';
import carrerasRoutes from './routes/carreras.routes.js';
import especializacionesRoutes from './routes/especializaciones.routes.js';
import horariosRoutes from './routes/horarios.routes.js';
import citasRoutes from './routes/citas.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import notificacionesRoutes from './routes/notificaciones.routes.js';
import atencionesRoutes from './routes/atenciones.routes.js';
import recomendacionesRoutes from './routes/recomendaciones.routes.js';
import recuperacionRoutes from './routes/recuperacion.routes.js';

const app = express();

// Configuración de Express
app.use(cors());
app.use(express.json());

// Rutas de Serena
app.use('/api/estudiantes', estudiantesRoutes);
app.use('/api/profesionales', profesionalesRoutes);
app.use('/api/carreras', carrerasRoutes);
app.use('/api/especializaciones', especializacionesRoutes);
app.use('/api/horarios', horariosRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/atenciones', atencionesRoutes);
app.use('/api/recomendaciones', recomendacionesRoutes);
app.use('/api/usuarios/recuperar-password', recuperacionRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.send('Bienvenido al backend de Serena 🌿');
});

// Comprobar conexión con PostgreSQL
app.get('/api/health', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT NOW() AS fecha, current_database() AS base_datos'
        );

        res.json({
            mensaje: 'Conexión exitosa con PostgreSQL',
            base_datos: resultado.rows[0].base_datos,
            fecha: resultado.rows[0].fecha
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'No se pudo conectar con la base de datos'
        });
    }
});

// Exportar aplicación
export default app;
