require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const path = require('path');

const app = express();

const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const publicDir = path.join(__dirname, 'public');

// ======================================
// VERIFICAR CONFIGURACIÓN
// ======================================

if (
    !process.env.SESSION_SECRET ||
    !process.env.MONGODB_URI ||
    !process.env.ADMIN_USER ||
    !process.env.ADMIN_PASSWORD_HASH
) {
    console.error('ERROR: Faltan datos en el archivo .env');
    process.exit(1);
}

if (isProduction) {
    app.set('trust proxy', 1);
}

// ======================================
// RECIBIR FORMULARIOS
// ======================================

app.use(express.urlencoded({
    extended: false,
    limit: '10kb'
}));

app.use(express.json({
    limit: '10kb'
}));

// ======================================
// CONFIGURACIÓN DE SESIONES
// ======================================

app.use(session({

    name: 'guimarsa.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        collectionName: 'sesiones'
    }),

    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 4 * 60 * 60 * 1000
    }

}));

// ======================================
// LIMITAR INTENTOS DE INICIO DE SESIÓN
// ======================================

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-7',

    legacyHeaders: false,

    message: 'Demasiados intentos. Intenta más tarde.'

});

// ======================================
// ARCHIVOS PÚBLICOS
// ======================================

// Permitir CSS, JavaScript e imágenes.
// Evitar acceso directo a las páginas HTML principales.

app.use((req, res, next) => {

    if (req.path === '/index.html') {
        return res.redirect('/');
    }

    if (req.path === '/login.html') {
        return res.redirect('/login');
    }

    express.static(publicDir, {
        index: false
    })(req, res, next);

});

// ======================================
// PÁGINA DE INICIO DE SESIÓN
// ======================================

app.get('/login', (req, res) => {

    if (req.session.autenticado) {
        return res.redirect('/');
    }

    res.sendFile(path.join(publicDir, 'login.html'));

});

// ======================================
// PROCESAR INICIO DE SESIÓN
// ======================================

app.post('/login', loginLimiter, async (req, res) => {

    const usuario = String(req.body.usuario || '').trim();

    const password = String(req.body.password || '');

    const usuarioConfigurado = (process.env.ADMIN_USER || '').trim();

    const hashConfigurado = (process.env.ADMIN_PASSWORD_HASH || '').trim();

    const usuarioCorrecto = usuario === usuarioConfigurado;

    let passwordCorrecta = false;

    console.log('DIAGNÓSTICO DE ACCESO:', {
        usuarioCoincide: usuarioCorrecto,
        hashPresente: Boolean(hashConfigurado),
        longitudHash: hashConfigurado.length,
        formatoHashValido: /^\$2[aby]\$\d{2}\$/.test(hashConfigurado)
    });

    try {

        passwordCorrecta = await bcrypt.compare(
            password,
            hashConfigurado
        );

        console.log('Resultado de contraseña:', passwordCorrecta);

    } catch (error) {

        console.error('Error al verificar contraseña:', error);

        return res.status(500).send(
            'Error al verificar los datos de acceso.'
        );

    }

    if (!usuarioCorrecto || !passwordCorrecta) {

        return res.status(401).send(`
            <h2>Usuario o contraseña incorrectos</h2>
            <a href="/login">Volver a intentar</a>
        `);

    }
    // Crear una sesión nueva

    req.session.regenerate((error) => {

        if (error) {

            console.error(error);

            return res.status(500).send(
                'Error al iniciar sesión.'
            );

        }

        req.session.autenticado = true;

        req.session.usuario = usuario;

        req.session.save((errorGuardar) => {

            if (errorGuardar) {

                console.error(errorGuardar);

                return res.status(500).send(
                    'Error al guardar la sesión.'
                );

            }

            res.redirect('/');

        });

    });

});

// ======================================
// PROTEGER PÁGINA PRINCIPAL
// ======================================

app.get('/', (req, res) => {

    if (!req.session.autenticado) {
        return res.redirect('/login');
    }

    res.sendFile(path.join(publicDir, 'index.html'));

});

// ======================================
// CERRAR SESIÓN
// ======================================

app.post('/logout', (req, res, next) => {

    req.session.destroy((error) => {

        if (error) {
            return next(error);
        }

        res.clearCookie('guimarsa.sid', {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax'
        });

        res.redirect('/login');

    });

});

// ======================================
// RUTAS INEXISTENTES
// ======================================

app.use((req, res) => {

    res.status(404).send('Página no encontrada.');

});

// ======================================
// MANEJO DE ERRORES
// ======================================

app.use((error, req, res, next) => {

    console.error('Error del servidor:', error);

    res.status(500).send('Ocurrió un error interno del servidor.');

});

// ======================================
// INICIAR SERVIDOR
// ======================================

app.listen(PORT, () => {

    console.log('================================');
    console.log('       GUIMARSA PRO 3.0');
    console.log('================================');
    console.log('Servidor iniciado correctamente');
    console.log(`Puerto: ${PORT}`);
    console.log('================================');

});