import api from './api';

// INICIAR SESIÓN
export const iniciarSesion = async (datos) => {
    const respuesta = await api('/usuarios/login', {
        method: 'POST',
        body: JSON.stringify(datos)
    });

    // Guardar el token de autenticación
    localStorage.setItem('token', respuesta.token);

    // Consultar el perfil completo del usuario
    const perfil = await api('/usuarios/perfil');

    // Guardar los datos actualizados del usuario
    localStorage.setItem(
        'usuario',
        JSON.stringify({
            ...respuesta.usuario,
            ...perfil.usuario
        })
    );

    return {
        ...respuesta,
        usuario: {
            ...respuesta.usuario,
            ...perfil.usuario
        }
    };
};

// REGISTRAR ESTUDIANTE
export const registrarEstudiante = (datos) => {
    return api('/usuarios/registro-estudiante', {
        method: 'POST',
        body: JSON.stringify(datos)
    });
};

// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
export const obtenerPerfil = () => {
    return api('/usuarios/perfil');
};

// CERRAR SESIÓN
export const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
};

// OBTENER USUARIO AUTENTICADO
export const obtenerUsuarioActual = () => {
    const usuario = localStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
};

// RECUPERAR CONTRASEÑA - PASO 1: SOLICITAR CÓDIGO
export const solicitarCodigoRecuperacion = ({ correo_institucional }) => {
    return api('/usuarios/recuperar-password/solicitar', {
        method: 'POST',
        body: JSON.stringify({ correo_institucional })
    });
};

// RECUPERAR CONTRASEÑA - PASO 2: VERIFICAR CÓDIGO
export const verificarCodigoRecuperacion = ({ correo_institucional, codigo }) => {
    return api('/usuarios/recuperar-password/verificar', {
        method: 'POST',
        body: JSON.stringify({ correo_institucional, codigo })
    });
};

// RECUPERAR CONTRASEÑA - PASO 3: RESTABLECER CONTRASEÑA
export const restablecerContrasena = ({ correo_institucional, codigo, nueva_contrasena }) => {
    return api('/usuarios/recuperar-password/restablecer', {
        method: 'POST',
        body: JSON.stringify({ correo_institucional, codigo, nueva_contrasena })
    });
};