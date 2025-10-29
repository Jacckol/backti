var express = require('express');

const Mail = require('../controllers/mail.controllers');
const Mensaje = require('../models/mensaje');
const Ofertas = require('../models/ofertas');

// ============================ CREAR OFERTA ============================
const crearOferta = (req, res) => {
    const ofertas = new Ofertas(req.body);
    ofertas.save()
        .then(data => {
            res.json(data);
            Mail.enviarMailOferta(ofertas);
        }).catch(err => {
            res.status(500).json({ msg: err.message });
        });
};

// ============================ POSTULARSE A OFERTA ============================
const postInsert = async (req, res) => {
    if (req.body._id) {
        let userExist = await Ofertas.findOne({
            _id: req.body._id,
            postulacion: { $elemMatch: { user: req.body.user } }
        });

        if (userExist) {
            return res.json({
                success: false,
                msj: 'El usuario ya se ha postulado a la oferta'
            });
        }

        Ofertas.updateOne(
            { _id: req.body._id },
            {
                $push: {
                    'postulacion': {
                        user: req.body.user,
                        descripcion: req.body.descripcion,
                        estatus: req.body.estatus
                    }
                }
            },
            (error) => {
                if (error) {
                    return res.json({
                        success: false,
                        msj: 'No se pudo agregar la Postulacion',
                        error
                    });
                } else {
                    return res.json({
                        success: true,
                        msj: 'Se agregó correctamente la Postulacion'
                    });
                }
            }
        );
    } else {
        return res.json({
            success: false,
            msj: 'No se pudo agregar la postulacion, verifique que el _id sea correcto'
        });
    }
};

// ============================ LISTAR OFERTAS ============================
const getOfertas = (req, res) => {
    const sort = { fechaReporte: -1 };
    Ofertas.find({ estado: { $ne: 'NO PUBLICADO' } })
        .sort(sort)
        .populate('usuario')
        .then(oferta => res.json(oferta))
        .catch(err => res.status(500).send({ msg: err.message }));
};

const getOfertasPremium = (req, res) => {
    const sort = { fechaReporte: -1 };
    Ofertas.find({ estado: { $ne: 'NO PUBLICADO' }, tipoPlan: { $ne: 'Free' } })
        .sort(sort)
        .populate('usuario')
        .then(oferta => res.json(oferta))
        .catch(err => res.status(500).send({ msg: err.message }));
};

// ============================ LISTAR OFERTAS DE UN USUARIO ============================
const getOferta = (req, res) => {
    Ofertas.find({ usuario: req.query.usuario_id })
        .populate('postulacion.user postulacion.descripcion usuario')
        .then(oferta => res.status(201).json(oferta))
        .catch(err => res.status(500).send({ msg: err.message }));
};

// ============================ OBTENER POR ID ============================
const getIdOferta = (req, res) => {
    Ofertas.findById(req.params._id).populate('usuario')
        .then(ofertas => {
            if (!ofertas) {
                return res.status(404).json({ msg: "Oferta no encontrada" });
            }
            res.json(ofertas);
        })
        .catch(err => res.status(500).json({ msg: "Error al obtener la oferta", err }));
};

// ============================ ACTUALIZAR OFERTA ============================
const actualizarOferta = (req, res) => {
    Ofertas.findByIdAndUpdate(req.body._id, req.body, { new: true })
        .then(ofertas => {
            if (!ofertas) {
                return res.status(404).json({ msg: "Oferta no encontrada" });
            }
            res.json(ofertas);
            Mail.enviarMailPublica(ofertas);
        })
        .catch(err => res.status(500).json({ msg: "Error al actualizar la oferta", err }));
};

// ============================ PUBLICAR OFERTA ============================
// Nuevo endpoint para cambiar estado a "PUBLICADO"
const publicarOferta = async (req, res) => {
    try {
        const { id } = req.params;
        const oferta = await Ofertas.findById(id);

        if (!oferta) {
            return res.status(404).json({ message: 'Oferta no encontrada' });
        }

        // Cambiar estado
        oferta.estado = 'PUBLICADO';
        await oferta.save();

        // Opcional: enviar correo al empleador notificando publicación
        try {
            Mail.enviarMailPublica(oferta);
        } catch (mailErr) {
            console.warn('No se pudo enviar correo de publicación:', mailErr);
        }

        res.status(200).json({
            message: 'Oferta publicada correctamente',
            oferta
        });
    } catch (error) {
        console.error('Error al publicar la oferta:', error);
        res.status(500).json({ message: 'Error al publicar la oferta' });
    }
};

// ============================ ELIMINAR OFERTA ============================
const eliminarOferta = (req, res) => {
    Ofertas.findByIdAndDelete(req.params._id)
        .then(ofertas => {
            if (!ofertas) {
                return res.status(404).json({ msg: "Oferta no encontrada" });
            }
            res.json({ msg: "Oferta eliminada correctamente" });
        })
        .catch(err => res.status(500).json({ msg: "Error al eliminar la oferta", err }));
};

// ============================ MENSAJES ============================
const registrarMensaje = async (req, res) => {
    const mensajeData = req.body.mensaje;
    const mensaje = new Mensaje({
        usuario: mensajeData.usuario._id,
        oferta: mensajeData.oferta._id,
        mensaje: mensajeData.mensaje,
        tipoUsuario: mensajeData.tipoUsuario,
        fecha: new Date(),
        estado: 'CREADO',
    });
    await mensaje.save();

    const resultMensajesAdministrador = await Mensaje.find({
        oferta: mensajeData.oferta._id,
        tipoUsuario: 'ADMINISTRADOR'
    });

    if (resultMensajesAdministrador.length === 1) {
        const oferta = await Ofertas.findOne({ _id: mensajeData.oferta._id });
        oferta.estado = 'EN_PROCESO_PRELIQUIDACION';
        oferta.save();
    }

    const resultMensajes = await Mensaje.find({ oferta: mensajeData.oferta._id });
    res.status(201).json({
        code: 'ui-2',
        error: 'creado',
        data: resultMensajes
    });
};

const obtenerMensajes = async (req, res) => {
    const idOferta = req.query.idOferta;
    if (!idOferta) {
        return res.status(404).json({
            code: 'ui-6',
            messageError: 'no existe la oferta',
            data: null
        });
    }

    const mensajes = await Mensaje.find({ oferta: idOferta, estado: { $ne: 'ELIMINADO' } });
    if (mensajes.length === 0) {
        res.status(404).json({
            code: 'ui-6',
            message: '',
            data: null
        });
    } else {
        res.status(200).json({
            code: 'ui-6',
            messageError: '',
            data: { mensajes }
        });
    }
};

// ============================ EXPORTAR ============================
module.exports = {
    crearOferta,
    postInsert,
    getOferta,
    getIdOferta,
    getOfertas,
    getOfertasPremium,
    actualizarOferta,
    publicarOferta, // 👈 nuevo método exportado
    eliminarOferta,
    registrarMensaje,
    obtenerMensajes
};
