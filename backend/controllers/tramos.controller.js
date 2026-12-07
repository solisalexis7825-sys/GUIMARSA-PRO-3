const Tramo = require('../models/Tramo');

const campos = [
    'cadenamiento',
    'reporteOAM',
    'sentido',
    'fechaAsignacion',
    'fechaReparacion',
    'estado',
    'avance',
    'latitud',
    'longitud',
    'observaciones',
    'fotografia'
];


function limpiar(body) {

    const data = {};

    for (const key of campos) {

        if (body[key] !== undefined) {
            data[key] = body[key];
        }

    }

    if (data.latitud === '') data.latitud = null;
    if (data.longitud === '') data.longitud = null;

    if (data.avance !== undefined) {
        data.avance = Number(data.avance);
    }

    if (data.latitud !== null && data.latitud !== undefined) {
        data.latitud = Number(data.latitud);
    }

    if (data.longitud !== null && data.longitud !== undefined) {
        data.longitud = Number(data.longitud);
    }

    return data;

}


// CONSULTAR TRAMOS

exports.listar = async (req, res, next) => {

    try {

        const tramos = await Tramo.find()
            .sort({ createdAt: -1 })
            .lean();

        res.json(tramos);

    } catch (error) {

        next(error);

    }

};


// REGISTRAR TRAMO

exports.crear = async (req, res, next) => {

    try {

        const data = limpiar(req.body);

        data.creadoPor = req.session.user.id;

        const tramo = await Tramo.create(data);

        res.status(201).json(tramo);

    } catch (error) {

        next(error);

    }

};


// ACTUALIZAR TRAMO

exports.actualizar = async (req, res, next) => {

    try {

        const tramo = await Tramo.findByIdAndUpdate(
            req.params.id,
            limpiar(req.body),
            {
                new: true,
                runValidators: true
            }
        );

        if (!tramo) {

            return res.status(404).json({
                message: 'Tramo no encontrado.'
            });

        }

        res.json(tramo);

    } catch (error) {

        next(error);

    }

};


// ELIMINAR TRAMO

exports.eliminar = async (req, res, next) => {

    try {

        const tramo = await Tramo.findByIdAndDelete(
            req.params.id
        );

        if (!tramo) {

            return res.status(404).json({
                message: 'Tramo no encontrado.'
            });

        }

        res.json({
            message: 'Tramo eliminado correctamente.'
        });

    } catch (error) {

        next(error);

    }

};