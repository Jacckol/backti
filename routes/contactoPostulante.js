const { Router } = require('express');
const contactoPostulanteController = require('../controllers/contactoPostulante');

const router = Router();

// Crear una nueva postulación
router.post('/', contactoPostulanteController.crearPostulacion);

// Obtener todas las ofertas disponibles para postular
router.get('/ofertas', contactoPostulanteController.getOfertaPostulacion);

// Obtener todas las postulaciones hechas por usuarios
router.get('/postulaciones', contactoPostulanteController.getPostulacion);

// Eliminar una postulación por ID
router.delete('/:id', contactoPostulanteController.eliminarPostulacion);

module.exports = router;
