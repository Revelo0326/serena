
const verificarRol = (...rolesPermitidos) => {

    return (req, res, next) => {

        // Comprobar que exista un usuario autenticado
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para acceder'
            });
        }

        // Comprobar que el rol esté autorizado
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta acción'
            });
        }

        // Permitir continuar
        next();
    };

};

export default verificarRol;
