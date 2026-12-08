import pool from '../config/database.js';

// OBTENER CONEXIÓN PARA TRANSACCIONES
export const obtenerConexion = async () => {
    return await pool.connect();
};

// ==========================================
// CONSULTAR CITAS REGISTRADAS
// ==========================================

export const consultarTodas = async (rol, idUsuario) => {
    const resultado = await pool.query(
        `
        SELECT
            c.id_cita,
            c.id_estudiante,
            ue.nombre_completo AS nombre_estudiante,
            c.id_horario,
            up.nombre_completo AS nombre_profesional,
            h.fecha,
            h.hora_inicio,
            h.duracion_minutos,
            c.motivo_consulta,
            c.estado,
            c.fecha_creacion
        FROM citas c
        INNER JOIN estudiantes e
            ON c.id_estudiante = e.id_estudiante
        INNER JOIN usuarios ue
            ON e.id_usuario = ue.id_usuario
        INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
        INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
        INNER JOIN usuarios up
            ON p.id_usuario = up.id_usuario
        WHERE
            (
                $1 = 'administrador'
                OR ($1 = 'estudiante' AND e.id_usuario = $2)
                OR ($1 = 'profesional' AND p.id_usuario = $2)
            )
        ORDER BY h.fecha DESC, h.hora_inicio DESC
        `,
        [rol, idUsuario]
    );

    return resultado.rows;
};

// ==========================================
// SOLICITAR UNA CITA
// ==========================================


 // BUSCAR Y BLOQUEAR ESTUDIANTE AUTENTICADO
export const buscarEstudiante = async (conexion, idUsuario) => {

    const resultado = await conexion.query(
        `
        SELECT id_estudiante
        FROM estudiantes
        WHERE id_usuario = $1
        FOR UPDATE
        `,
        [idUsuario]
    );

    return resultado.rows[0] || null;
};

 // CONSULTAR CITAS PROGRAMADAS DEL ESTUDIANTE
export const contarCitasProgramadas = async (
    conexion,
    idEstudiante
) => {

    const resultado = await conexion.query(
        `
        SELECT COUNT(*) AS total
        FROM citas
        WHERE id_estudiante = $1
          AND estado = 'programada'
        `,
        [idEstudiante]
    );

    return Number(resultado.rows[0].total);
};


// CONSULTAR Y BLOQUEAR HORARIO
export const buscarHorarioBloqueado = async (conexion, idHorario) => {
    const resultado = await conexion.query(
        `SELECT
            h.id_horario,
            h.id_profesional,
            h.fecha,
            h.hora_inicio,
            h.estado
         FROM horarios_disponibles h
         INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
         INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
         WHERE h.id_horario = $1
           AND u.estado = TRUE
         FOR UPDATE OF h`,
        [idHorario]
    );

    return resultado.rows[0] || null;
};

// VALIDAR QUE EL HORARIO SEA FUTURO
export const validarHorarioFuturo = async (conexion, fecha, hora) => {
    const resultado = await conexion.query(
        `SELECT ($1::date + $2::time) > LOCALTIMESTAMP AS es_futuro`,
        [fecha, hora]
    );

    return resultado.rows[0].es_futuro;
};

// INSERTAR CITA
export const insertarCita = async (conexion, datos) => {
    const resultado = await conexion.query(
        `INSERT INTO citas (
            id_estudiante,
            id_horario,
            motivo_consulta,
            estado,
            fecha_creacion
        )
        VALUES ($1, $2, $3, 'programada', CURRENT_TIMESTAMP)
        RETURNING id_cita, id_estudiante, id_horario,
                  motivo_consulta, estado, fecha_creacion`,
        [
            datos.id_estudiante,
            datos.id_horario,
            datos.motivo_consulta
        ]
    );

    return resultado.rows[0];
};

// RESERVAR HORARIO
export const reservarHorario = async (conexion, idHorario) => {
    await conexion.query(
        `UPDATE horarios_disponibles
         SET estado = 'reservado'
         WHERE id_horario = $1`,
        [idHorario]
    );
};

// REGISTRAR CREACIÓN EN EL HISTORIAL
export const registrarHistorialCreacion = async (
    conexion,
    idCita,
    fecha,
    hora
) => {
    await conexion.query(
        `INSERT INTO historial_citas (
            id_cita,
            accion,
            fecha_nueva,
            hora_nueva,
            motivo
        )
        VALUES ($1, 'creacion', $2, $3, $4)`,
        [
            idCita,
            fecha,
            hora,
            'Creación de la cita'
        ]
    );
};

// CREAR NOTIFICACIÓN
export const crearNotificacion = async (
    conexion,
    idUsuario,
    idCita,
    tipo,
    titulo,
    mensaje
) => {
    await conexion.query(
        `INSERT INTO notificaciones (
            id_usuario,
            id_cita,
            tipo,
            titulo,
            mensaje
        )
        VALUES ($1, $2, $3, $4, $5)`,
        [idUsuario, idCita, tipo, titulo, mensaje]
    );
};

// ==========================================
// CANCELAR UNA CITA
// ==========================================

// BUSCAR Y BLOQUEAR CITA Y HORARIO
export const buscarCitaParaCancelar = async (conexion, idCita) => {
    const resultado = await conexion.query(
        `SELECT
            c.id_cita,
            c.estado,
            c.id_estudiante,
            c.id_horario,
            h.id_profesional,
            h.fecha,
            h.hora_inicio,
            e.id_usuario AS id_usuario_estudiante,
            p.id_usuario AS id_usuario_profesional
         FROM citas c
         INNER JOIN estudiantes e
            ON c.id_estudiante = e.id_estudiante
         INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
         INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
         WHERE c.id_cita = $1
         FOR UPDATE OF c, h`,
        [idCita]
    );

    return resultado.rows[0] || null;
};

// ACTUALIZAR ESTADO DE LA CITA
export const actualizarEstadoCita = async (
    conexion,
    idCita,
    estado
) => {
    await conexion.query(
        `UPDATE citas
         SET estado = $1
         WHERE id_cita = $2`,
        [estado, idCita]
    );
};

// LIBERAR HORARIO
export const liberarHorario = async (conexion, idHorario) => {
    await conexion.query(
        `UPDATE horarios_disponibles
         SET estado = 'disponible'
         WHERE id_horario = $1
           AND estado = 'reservado'`,
        [idHorario]
    );
};

// REGISTRAR CANCELACIÓN EN EL HISTORIAL
export const registrarHistorialCancelacion = async (
    conexion,
    idCita,
    fecha,
    hora
) => {
    await conexion.query(
        `INSERT INTO historial_citas (
            id_cita,
            accion,
            fecha_anterior,
            hora_anterior,
            motivo
        )
        VALUES ($1, 'cancelacion', $2, $3, $4)`,
        [
            idCita,
            fecha,
            hora,
            'Cancelación de la cita por parte del estudiante'
        ]
    );
};

// ==========================================
// REPROGRAMAR UNA CITA
// ==========================================

// BUSCAR Y BLOQUEAR CITA Y HORARIO ACTUAL
export const buscarCitaParaReprogramar = async (
    conexion,
    idCita
) => {
    const resultado = await conexion.query(
        `SELECT
            c.id_cita,
            c.estado,
            c.id_estudiante,
            c.id_horario,
            e.id_usuario,
            h.id_profesional,
            h.fecha AS fecha_anterior,
            h.hora_inicio AS hora_anterior,
            p.id_usuario AS id_usuario_profesional
         FROM citas c
         INNER JOIN estudiantes e
            ON c.id_estudiante = e.id_estudiante
         INNER JOIN horarios_disponibles h
            ON c.id_horario = h.id_horario
         INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
         WHERE c.id_cita = $1
         FOR UPDATE OF c, h`,
        [idCita]
    );

    return resultado.rows[0] || null;
};

// BUSCAR Y BLOQUEAR NUEVO HORARIO
export const buscarNuevoHorario = async (
    conexion,
    idHorario
) => {
    const resultado = await conexion.query(
        `SELECT
            h.id_horario,
            h.id_profesional,
            h.fecha,
            h.hora_inicio,
            h.estado
         FROM horarios_disponibles h
         INNER JOIN profesionales p
            ON h.id_profesional = p.id_profesional
         INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
         WHERE h.id_horario = $1
           AND u.estado = TRUE
         FOR UPDATE OF h`,
        [idHorario]
    );

    return resultado.rows[0] || null;
};

// LIBERAR HORARIO ANTERIOR Y CONFIRMAR ACTUALIZACIÓN
export const liberarHorarioAnterior = async (
    conexion,
    idHorario
) => {
    const resultado = await conexion.query(
        `UPDATE horarios_disponibles
         SET estado = 'disponible'
         WHERE id_horario = $1
           AND estado = 'reservado'
         RETURNING id_horario`,
        [idHorario]
    );

    return resultado.rows.length > 0;
};

// RESERVAR NUEVO HORARIO Y CONFIRMAR ACTUALIZACIÓN
export const reservarNuevoHorario = async (
    conexion,
    idHorario
) => {
    const resultado = await conexion.query(
        `UPDATE horarios_disponibles
         SET estado = 'reservado'
         WHERE id_horario = $1
           AND estado = 'disponible'
         RETURNING id_horario`,
        [idHorario]
    );

    return resultado.rows.length > 0;
};

// ACTUALIZAR HORARIO ASOCIADO A LA CITA
export const actualizarHorarioCita = async (
    conexion,
    idHorario,
    idCita
) => {
    await conexion.query(
        `UPDATE citas
         SET id_horario = $1
         WHERE id_cita = $2`,
        [idHorario, idCita]
    );
};

// REGISTRAR REPROGRAMACIÓN EN EL HISTORIAL
export const registrarHistorialReprogramacion = async (
    conexion,
    datos
) => {
    await conexion.query(
        `INSERT INTO historial_citas (
            id_cita,
            accion,
            fecha_anterior,
            hora_anterior,
            fecha_nueva,
            hora_nueva,
            motivo
        )
        VALUES ($1, 'reprogramacion', $2, $3, $4, $5, $6)`,
        [
            datos.id_cita,
            datos.fecha_anterior,
            datos.hora_anterior,
            datos.fecha_nueva,
            datos.hora_nueva,
            'Reprogramación de la cita por parte del estudiante'
        ]
    );
};
