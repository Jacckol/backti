const { Router } = require('express');
const hojaVidaController = require('../controllers/hojavida');

const router = Router();

// Crear nueva hoja de vida
router.post('/', hojaVidaController.crearHoja);

// Inserción especial (si aplica)
router.post('/insertar', hojaVidaController.postInsert);

// Obtener todas las hojas (admin)
router.get('/todos', hojaVidaController.getHoja);

// Obtener hojas premium
router.get('/premium', hojaVidaController.getHojaPremium);

// Obtener hojas filtradas (usuario, búsqueda, etc.)
router.get('/', hojaVidaController.getHojavida);

// Obtener hoja por ID
router.get('/:id', hojaVidaController.getIdHoja);

// Actualizar hoja de vida por ID
router.put('/:id', hojaVidaController.actualizarHoja);

// Eliminar hoja de vida por ID
router.delete('/:id', hojaVidaController.eliminarHoja);

module.exports = router;
