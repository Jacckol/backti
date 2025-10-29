const { Router } = require('express');
const ofertasEmpleo = require('../controllers/ofertas.js');

const router = Router();

// ====================== CREAR O INSERTAR ======================
router.post('/crear', ofertasEmpleo.crearOferta);
router.post('/insertar', ofertasEmpleo.postInsert);

// ====================== OBTENER ======================
router.get('/', ofertasEmpleo.getOferta);               // una o varias según query
router.get('/todos', ofertasEmpleo.getOfertas);         // todas
router.get('/premium', ofertasEmpleo.getOfertasPremium);
router.get('/:_id', ofertasEmpleo.getIdOferta);

// ====================== ACTUALIZAR Y ELIMINAR ======================
router.put('/', ofertasEmpleo.actualizarOferta);
router.delete('/:_id', ofertasEmpleo.eliminarOferta);

// ====================== PUBLICAR OFERTA (NUEVA RUTA) ======================
// PUT /api/oferta/:id/publicar
router.put('/:id/publicar', ofertasEmpleo.publicarOferta);

// ====================== MENSAJES RELACIONADOS CON OFERTAS ======================
router.post('/enviar/mensajes', ofertasEmpleo.registrarMensaje);
router.get('/traer/mensajes', ofertasEmpleo.obtenerMensajes);

module.exports = router;
