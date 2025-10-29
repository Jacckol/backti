const { response } = require('express');
const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuario');
const { generarJWT } = require('../helpers/jwt');
const Mail = require('../controllers/mail.controllers');

// ===================== OBTENER USUARIOS =====================
const getUsuarios = async(req, res) => {
    try {
        const usuarios = await Usuario.find({}, 'email role img');
        res.json({ ok: true, usuarios });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al obtener usuarios', error: error.message });
    }
};

// ===================== CREAR USUARIO =====================
const crearUsuario = async(req, res = response) => {
    const { email, password } = req.body;

    try {
        const existeEmail = await Usuario.findOne({ email });
        if (existeEmail) {
            return res.status(400).json({ ok: false, msg: 'El correo ya está registrado' });
        }

        const usuario = new Usuario(req.body);
        // Encriptar contraseña
        const salt = bcrypt.genSaltSync();
        usuario.password = bcrypt.hashSync(password, salt);

        await usuario.save();

        res.json({ ok: true, usuario });
    } catch (error) {
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Error inesperado usuario no guardado' });
    }
};

// ===================== ACTUALIZAR USUARIO =====================
const actualizarUsuario = async(req, res = response) => {
    const uid = req.params.id;

    try {
        const usuarioDB = await Usuario.findById(uid);
        if (!usuarioDB) return res.status(404).json({ ok: false, msg: 'No existe un usuario por ese id' });

        const { password, google, email, ...campos } = req.body;

        if (usuarioDB.email !== email) {
            const existeEmail = await Usuario.findOne({ email });
            if (existeEmail) return res.status(400).json({ ok: false, msg: 'Ya existe un usuario con ese email' });
        }

        campos.email = email;
        const usuarioActualizado = await Usuario.findByIdAndUpdate(uid, campos, { new: true });

        res.json({ ok: true, usuario: usuarioActualizado });
    } catch (error) {
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Error inesperado' });
    }
};

// ===================== ACTUALIZAR ADMIN =====================
const actualizarUsuarioAdmin = async(req, res) => {
    const id = req.params.id;
    const body = req.body;

    try {
        const usuario = await Usuario.findById(id);
        if (!usuario) return res.status(404).json({ ok: false, msg: `No existe usuario con id ${id}` });

        usuario.nombre = body.usuario;
        usuario.email = body.email;
        usuario.role = body.role;
        usuario.img = body.img;

        const usuarioGuardado = await usuario.save();

        res.status(200).json({ ok: true, usuario: usuarioGuardado });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, msg: 'Error al actualizar usuario', error: err.message });
    }
};

// ===================== ACTUALIZAR PLAN =====================
const actualizarUsuarioPlan = async(req, res) => {
    const { _id, tipoPlan } = req.body;

    try {
        const usuario = await Usuario.findById(_id);
        if (!usuario) return res.status(404).json({ ok: false, msg: `Usuario no encontrado con id ${_id}` });

        usuario.tipoPlan = tipoPlan;
        const usuarioGuardado = await usuario.save();

        res.status(200).json({ ok: true, usuario: usuarioGuardado });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, msg: 'Error al actualizar plan', error: err.message });
    }
};

// ===================== ELIMINAR USUARIO =====================
const borrarUsuario = async(req, res = response) => {
    const uid = req.params.id;

    try {
        const usuarioDB = await Usuario.findById(uid);
        if (!usuarioDB) return res.status(404).json({ ok: false, msg: 'No existe un usuario por ese id' });

        await Usuario.findByIdAndDelete(uid);

        res.json({ ok: true, msg: 'Usuario eliminado' });
    } catch (error) {
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Hable con el administrador' });
    }
};

// ===================== LISTAR ADMIN =====================
const usuariosAdmin = async(req, res) => {
    const desde = Number(req.query.desde) || 0;
    try {
        const [usuarios, total] = await Promise.all([
            Usuario.find({}, 'usuario email img role').skip(desde).limit(20),
            Usuario.countDocuments()
        ]);

        res.status(200).json({ ok: true, usuarios, total });
    } catch (err) {
        res.status(500).json({ ok: false, mensaje: 'Error cargando usuarios', errors: err.message });
    }
};

// ===================== OBTENER POR ID =====================
const getIdUsuario = async(req, res) => {
    const { _id } = req.params;
    try {
        const usuario = await Usuario.findById(_id);
        if (!usuario) return res.status(404).json({ ok: false, msg: `Usuario no encontrado con id ${_id}` });

        res.json(usuario);
    } catch (err) {
        res.status(500).json({ ok: false, msg: 'Error al obtener usuario', error: err.message });
    }
};

module.exports = {
    getUsuarios,
    crearUsuario,
    actualizarUsuario,
    actualizarUsuarioAdmin,
    actualizarUsuarioPlan,
    borrarUsuario,
    usuariosAdmin,
    getIdUsuario
};
