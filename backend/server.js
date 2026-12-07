require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cors = require('cors');
const User = require('./models/User');

const conectarDB = require('./config/database');

const app = express();

const production = process.env.NODE_ENV === 'production';

if (production) {
    app.set('trust proxy', 1);
}


// CONFIGURACIÓN CORS

const origenes = (
    process.env.FRONTEND_ORIGIN || 'http://127.0.0.1:5500'
).split(',').map(x => x.trim());

app.use(cors({

    origin(origin, callback) {

        if (!origin || origenes.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error('Origen no autorizado por CORS.'));

    },

    credentials: true

}));


// RECIBIR JSON

app.use(express.json({
    limit: '2mb'
}));


// SESIONES

app.use(session({

    name: 'guimarsa.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({

        mongoUrl: process.env.MONGODB_URI,

        collectionName: 'sessions'

    }),

    cookie: {

        httpOnly: true,

        secure: production,

        sameSite: production ? 'none' : 'lax',

        maxAge: 4 * 60 * 60 * 1000

    }

}));


// COMPROBAR SERVIDOR

app.get('/api/health', (req, res) => {

    res.json({

        status: 'ok',

        app: 'GUIMARSA PRO 3.0'

    });

});


// RUTAS

app.use(
    '/api/auth',
    require('./routes/auth.routes')
);

app.use(
    '/api/tramos',
    require('./routes/tramos.routes')
);


// MANEJO DE ERRORES

app.use((error, req, res, next) => {

    console.error(error);

    if (error.code === 11000) {

        return res.status(409).json({
            message: 'El dato ya existe.'
        });

    }

    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {

        return res.status(400).json({
            message: 'Los datos enviados no son válidos.'
        });

    }

    res.status(500).json({
        message: 'Error interno del servidor.'
    });

});


// INICIAR SERVIDOR

const PORT = process.env.PORT || 3000;

conectarDB().then(async () => {

    if (
        process.env.ADMIN_USER &&
        process.env.ADMIN_PASSWORD_HASH
    ) {

        await User.updateOne(

            {
                username: process.env.ADMIN_USER
            },

            {
                $setOnInsert: {

                    username: process.env.ADMIN_USER,

                    passwordHash: process.env.ADMIN_PASSWORD_HASH,

                    role: 'admin'

                }
            },

            {
                upsert: true
            }

        );

        console.log('Administrador inicial verificado.');

    }

    app.listen(PORT, () => {

        console.log(
            `GUIMARSA API escuchando en puerto ${PORT}`
        );

    });

}).catch(error => {

    console.error(
        'No fue posible iniciar:',
        error.message
    );

    process.exit(1);

});