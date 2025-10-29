const { Router } = require('express');
const NotificationController = require('../controllers/calificacion');

const router = Router();

// Crear notificación general
router.post('/', NotificationController.creaNotification);

// Crear notificación para hoja de vida
router.post('/postulacion', NotificationController.creaNotificationHoja);

// Obtener todas las notificaciones o por ID (según lo implementado en el controller)
router.get('/', NotificationController.getNotificationId);

// Obtener notificaciones de usuario
router.get('/post', NotificationController.getUsuario);

// Obtener todas las notificaciones UPDI
router.get('/updi', NotificationController.getAllUPDI);

// Actualizar notificaciones
router.put('/', NotificationController.actualizarNotificationes);

// Eliminar una notificación por ID
router.delete('/:_id', NotificationController.eliminarNotification);

module.exports = router;
