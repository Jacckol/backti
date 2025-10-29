/*
    Ruta: /api/usuarios
*/
const { Router } = require('express');
const mdAutenticacion = require('../middlewares/autenticacion');

const {
    getUsuarios,
    crearUsuario,
    actualizarUsuarioPlan,
    borrarUsuario,
    actualizarUsuarioAdmin,
    usuariosAdmin,
    getIdUsuario,
    actualizarUsuario
} = require('../controllers/usuarios');

const router = Router();

// GET
router.get('/', usuariosAdmin);           // Listado para admin
router.get('/todos', getUsuarios);        // Todos los usuarios
router.get('/:_id', getIdUsuario);        // Obtener por id

// POST
router.post('/', crearUsuario);

// PUT
router.put('/:id', actualizarUsuarioAdmin);   // Actualizar admin
router.put('/plan', actualizarUsuarioPlan);  // Actualizar plan
router.put('/user/:id', actualizarUsuario);  // Actualizar usuario normal

// DELETE
router.delete('/:id', borrarUsuario);

module.exports = router;
