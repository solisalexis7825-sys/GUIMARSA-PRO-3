const mongoose = require('mongoose');

const tramoSchema = new mongoose.Schema({

    cadenamiento: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    reporteOAM: {
        type: String,
        default: ''
    },

    sentido: {
        type: String,
        enum: [
            'A DERECHO',
            'A IZQUIERDO',
            'AMBOS SENTIDOS'
        ],
        required: true
    },

    fechaAsignacion: {
        type: String,
        default: ''
    },

    fechaReparacion: {
        type: String,
        default: ''
    },

    estado: {
        type: String,
        enum: [
            'Pendiente',
            'En proceso',
            'Finalizado'
        ],
        default: 'Pendiente'
    },

    avance: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    latitud: {
        type: Number,
        min: -90,
        max: 90,
        default: null
    },

    longitud: {
        type: Number,
        min: -180,
        max: 180,
        default: null
    },

    observaciones: {
        type: String,
        default: ''
    },

    fotografia: {
        type: String,
        default: ''
    },

    creadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Tramo', tramoSchema);