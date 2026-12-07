const router = require('express').Router();

const controlador = require('../controllers/tramos.controller');

const {
    requerirLogin,
    requerirAdmin
} = require('../middleware/auth');


router.use(requerirLogin);


// CONSULTAR

router.get('/', controlador.listar);


// REGISTRAR

router.post(
    '/',
    requerirAdmin,
    controlador.crear
);


// ACTUALIZAR

router.put(
    '/:id',
    requerirAdmin,
    controlador.actualizar
);


// ELIMINAR

router.delete(
    '/:id',
    requerirAdmin,
    controlador.eliminar
);


module.exports = router;