const API_URL = import.meta.env.VITE_API_URL;

// Función central para realizar peticiones al backend
const api = async (ruta, opciones = {}) => {
    const token = localStorage.getItem('token');

    const encabezados = {
        ...opciones.headers
    };

    // Agregar el tipo de contenido cuando se envía un cuerpo
    if (opciones.body) {
        encabezados['Content-Type'] = 'application/json';
    }

    // Agregar el token si existe una sesión iniciada
    if (token) {
        encabezados.Authorization = `Bearer ${token}`;
    }

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: encabezados
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(
            datos.mensaje || 'Ocurrió un error al comunicarse con el servidor'
        );
    }

    return datos;
};

export default api;
