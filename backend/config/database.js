const mongoose = require('mongoose');

async function conectarDB() {

    if (!process.env.MONGODB_URI) {
        throw new Error('Falta configurar MONGODB_URI');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB conectado correctamente');

}

module.exports = conectarDB;