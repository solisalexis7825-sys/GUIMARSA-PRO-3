function requerirLogin(req, res, next) {

    if (!req.session || !req.session.user) {

        return res.status(401).json({
            message: 'Inicia sesión para continuar.'
        });

    }

    next();
}


function requerirAdmin(req, res, next) {

    if (req.session?.user?.role !== 'admin') {

        return res.status(403).json({
            message: 'Se requiere una cuenta administradora.'
        });

    }

    next();
}


module.exports = {
    requerirLogin,
    requerirAdmin
};