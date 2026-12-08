
import jwt from 'jsonwebtoken';

// Verificar que el usuario haya iniciado sesión
const verificarToken = (req, res, next) => {

    try {

        // Obtener el token enviado en la solicitud
        const encabezado = req.headers.authorization;

        if (!encabezado || !encabezado.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No se ha proporcionado un token de autenticación'
            });
        }

        // Extraer el token
        const token = encabezado.split(' ')[1];

        // Verificar que el token sea válido
        const datosUsuario = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Guardar los datos del usuario en la solicitud
        req.usuario = datosUsuario;

        // Permitir continuar
        next();

    } catch (error) {

        return res.status(401).json({
            mensaje: 'Token inválido o expirado'
        });

    }
};

export default verificarToken;
