const router = require('express').Router();

const rateLimit = require('express-rate-limit');

const auth = require('../controllers/auth.controller');


const limiteLogin = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 8,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        message: 'Demasiados intentos. Espera 15 minutos.'
    }

});


router.get('/me', auth.me);

router.post('/login', limiteLogin, auth.login);

router.post('/logout', auth.logout);

router.post('/register', auth.register);


module.exports = router;