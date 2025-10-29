const { Router } = require('express');
const cursosCompradosController = require('../controllers/cursosComprados');

const router = Router();

// Crear una compra de curso
router.post('/', cursosCompradosController.crearCurso);

// Obtener cursos comprados de un usuario
router.get('/', cursosCompradosController.getCursosUsuario);

// Obtener todos los cursos comprados (admin)
router.get('/todos', cursosCompradosController.getCursos);

// Obtener un curso comprado por ID
router.get('/:id', cursosCompradosController.getIdCurso);

// Actualizar un curso comprado por ID
router.put('/:id', cursosCompradosController.actualizarCurso);

// Eliminar un curso comprado por ID
router.delete('/:id', cursosCompradosController.eliminarCurso);

module.exports = router;
