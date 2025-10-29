const { Router } = require('express');
const cursosController = require('../controllers/cursos');

const router = Router();

// Crear un nuevo curso
router.post('/', cursosController.crearCurso);

// Obtener todos los cursos
router.get('/', cursosController.getCursos);

// Obtener un curso por ID
router.get('/:id', cursosController.getIdCurso);

// Actualizar un curso por ID
router.put('/:id', cursosController.actualizarCurso);

// Eliminar un curso por ID
router.delete('/:id', cursosController.eliminarCurso);

module.exports = router;
