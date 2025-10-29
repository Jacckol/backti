var express = require('express');
var bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');

var SEED = require('../config/config').SEED;

var app = express();
var Usuario = require('../models/usuario');
var mdAutenticacion = require('../middlewares/autenticacion');

// 🔹 Ruta para renovar token
app.get('/renuevatoken', mdAutenticacion.verificaToken, (req, res) => {
  try {
    var token = jwt.sign({ usuario: req.usuario }, SEED, { expiresIn: 115200 }); // 24 horas

    res.status(200).json({
      ok: true,
      token: token
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al renovar token',
      error
    });
  }
});

// 🔹 Ruta para login
app.post('/', async (req, res) => {
  const body = req.body;

  try {
    // 🔸 Buscar el usuario por email (ya sin callback)
    const usuarioDB = await Usuario.findOne({ email: body.email });

    if (!usuarioDB) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Credenciales incorrectas - email'
      });
    }

    // 🔸 Verificar contraseña
    const passwordValida = bcrypt.compareSync(body.password, usuarioDB.password);
    if (!passwordValida) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Credenciales incorrectas - password'
      });
    }

    // 🔸 Generar token
    usuarioDB.password = ':)';
    const token = jwt.sign({ usuario: usuarioDB }, SEED, { expiresIn: 115200 });

    res.status(200).json({
      ok: true,
      usuario: usuarioDB,
      token: token,
      id: usuarioDB._id,
      menu: obtenerMenu(usuarioDB.role)
    });
  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({
      ok: false,
      mensaje: 'Error en el servidor al procesar el login',
      error: err.message
    });
  }
});

// 🔹 Función para generar el menú según el rol
function obtenerMenu(ROLE) {
  var menu = [
    {
      submenu: []
    }
  ];

  console.log('ROLE', ROLE);

  if (ROLE === 'ADMIN_ROLE') {
    menu[0].submenu.unshift(
      { titulo: 'Usuarios', url: '/dashboard/administrador' },
      { titulo: 'Crear cursos', url: '/dashboard/crearCurso' },
      { titulo: 'Ver cursos', url: '/dashboard/verCurso' },
      { titulo: 'Cursos Comprados', url: '/dashboard/cursosCompradosT' },
      { titulo: 'Perfiles publicados ', url: '/dashboard/perfilesAdmin' },
      { titulo: 'Ofertas publicadas', url: '/dashboard/ofertasAdmin' },
      { titulo: 'Empleadores Premium', url: '/dashboard/suscripcionesEmpleadores' },
      { titulo: 'Empleados Premium', url: '/dashboard/suscripcionesEmpleados' }
    );
  }

  if (ROLE === 'USER_ROLE') {
    menu[0].submenu.unshift();
  }

  if (ROLE === 'EMPLEADOR_ROLE') {
    menu[0].submenu.unshift(
      { titulo: 'Publicar Oferta', url: '/dashboard/admininico' },
      { titulo: 'Ver ofertas publicadas', url: '/dashboard/verofertas' },
      { titulo: 'Postulaciones', url: '/dashboard/postulacionOfertas' },
      { titulo: 'Mis Suscripciones', url: '/dashboard/planes' },
      { titulo: 'Perfiles Empleados', url: '/dashboard/perfiles' },
      { titulo: 'Perfiles Contactados', url: '/dashboard/postulantesContactados' },
      { titulo: 'Cursos', url: '/dashboard/cursosEmpleadores' },
      { titulo: 'Cursos Comprados', url: '/dashboard/cursosCompradosEmpleador' }
    );
  }

  if (ROLE === 'EMPLEADO_ROLE') {
    menu[0].submenu.unshift(
      { titulo: 'Hoja de Vida', url: '/dashboard/hojavida' },
      { titulo: 'Editar Hoja de vida', url: '/dashboard/verhoja' },
      { titulo: 'Mis Suscripciones', url: '/dashboard/planes/empleados' },
      { titulo: 'Aplicar a una oferta', url: '/dashboard/ofertasPublicadas' },
      { titulo: 'Mis Postulaciones', url: '/dashboard/ofertasPostuladas' },
      { titulo: 'Empleador solicitando', url: '/dashboard/teContactaron' },
      { titulo: 'Cursos', url: '/dashboard/cursosEmpleados' },
      { titulo: 'Cursos Comprados', url: '/dashboard/cursosComprados' }
    );
  }

  if (ROLE === 'PROFESIONAL_ROLE') {
    menu[0].submenu.unshift(
      { titulo: 'Hoja de Vida', url: '/dashboard/hojavidaprofesional' },
      { titulo: 'Editar Hoja de vida', url: '/dashboard/verhojaProfesional' },
      { titulo: 'Mis Suscripciones', url: '/dashboard/planes/empleados' },
      { titulo: 'Ofertas', url: '/dashboard/ofertasPublicadas' },
      { titulo: 'Mis Postulaciones', url: '/dashboard/ofertasPostuladas' },
      { titulo: 'Empleador solicitando', url: '/dashboard/teContactaron' },
      { titulo: 'Cursos', url: '/dashboard/cursosEmpleados' }
    );
  }

  if (ROLE === 'CAPACITATE_ROLE') {
    menu[0].submenu.unshift(
      { titulo: 'Cursos', url: '/dashboard/cursosCompra' },
      { titulo: 'Cursos comprados', url: '/dashboard/cursosComprad' }
    );
  }

  return menu;
}

module.exports = app;
