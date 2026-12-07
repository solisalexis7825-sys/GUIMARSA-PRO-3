const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.me = (req, res) => {

    res.json({
        user: req.session.user || null
    });

};


exports.login = async (req, res, next) => {

    try {

        const username = String(
            req.body.username || ''
        ).trim();

        const password = String(
            req.body.password || ''
        );

        if (!username || !password) {

            return res.status(400).json({
                message: 'Escribe usuario y contraseña.'
            });

        }

        const user = await User.findOne({
            username
        });

        if (
            !user ||
            !(await bcrypt.compare(
                password,
                user.passwordHash
            ))
        ) {

            return res.status(401).json({
                message: 'Usuario o contraseña incorrectos.'
            });

        }

        req.session.regenerate(err => {

            if (err) return next(err);

            req.session.user = {
                id: user._id.toString(),
                username: user.username,
                role: user.role
            };

            req.session.save(error => {

                if (error) return next(error);

                res.json({
                    message: 'Sesión iniciada.',
                    user: req.session.user
                });

            });

        });

    } catch (error) {

        next(error);

    }

};


exports.logout = (req, res, next) => {

    req.session.destroy(error => {

        if (error) return next(error);

        res.clearCookie('guimarsa.sid', {
            httpOnly: true,
            sameSite: process.env.NODE_ENV === 'production'
                ? 'none'
                : 'lax',
            secure: process.env.NODE_ENV === 'production'
        });

        res.json({
            message: 'Sesión cerrada.'
        });

    });

};


exports.register = async (req, res, next) => {

    try {

        const username = String(
            req.body.username || ''
        ).trim();

        const password = String(
            req.body.password || ''
        );

        if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {

            return res.status(400).json({
                message: 'El usuario debe tener entre 3 y 40 caracteres.'
            });

        }

        if (password.length < 10) {

            return res.status(400).json({
                message: 'La contraseña debe tener al menos 10 caracteres.'
            });

        }

        if (await User.exists({ username })) {

            return res.status(409).json({
                message: 'Ese usuario ya existe.'
            });

        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            username,
            passwordHash,
            role: 'usuario'
        });

        res.status(201).json({

            message: 'Usuario registrado correctamente.',

            user: {
                username: user.username
            }

        });

    } catch (error) {

        next(error);

    }

};