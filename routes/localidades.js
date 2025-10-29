const { Router } = require('express');
const localidadesController = require('../controllers/localidades');

const router = Router();

// Crear localidad
router.post('/', localidadesController.crearlocalidad);

// Obtener todas las localidades
router.get('/', localidadesController.getLocalidad);

// Actualizar localidad por ID
router.put('/:id', localidadesController.actualizarLocalidad);

// Eliminar localidad por ID
router.delete('/:id', localidadesController.eliminarLocalidad);

module.exports = router;
