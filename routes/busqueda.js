'use strict';

const express = require('express');
const app = express();

const Usuario = require('../models/usuario');
const Ofertas = require('../models/ofertas');
const Hoja = require('../models/hojavida');

// ==============================
// Búsqueda por colección
// ==============================
app.get('/coleccion/:tabla/:busqueda', async (req, res) => {
  const { tabla, busqueda } = req.params;
  const regex = new RegExp(busqueda, 'i');

  try {
    let data;

    switch (tabla) {
      case 'usuarios':
        data = await buscarUsuarios(regex);
        break;
      case 'ofertas':
        data = await buscarOfertas(regex);
        break;
      case 'hojavida':
        data = await buscarHoja(regex);
        break;
      default:
        return res.status(400).json({
          ok: false,
          mensaje:
            'Los tipos de búsqueda sólo son: usuarios, ofertas y hojavida',
          error: { message: 'Tipo de tabla/colección no válido' },
        });
    }

    res.status(200).json({ ok: true, [tabla]: data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, mensaje: 'Error en la búsqueda', error });
  }
});

// ==============================
// Búsqueda general
// ==============================
app.get('/todo/:busqueda', async (req, res) => {
  const regex = new RegExp(req.params.busqueda, 'i');

  try {
    const [
      usuarios,
      ofertas,
      hojavida,
      ofertasPremium,
      hojavidaPremium,
    ] = await Promise.all([
      buscarUsuarios(regex),
      buscarOfertas(regex),
      buscarHoja(regex),
      buscarOfertasPremium(regex),
      buscarHojaPremium(regex),
    ]);

    res.status(200).json({
      ok: true,
      usuarios,
      ofertas,
      hojavida,
      ofertasPremium,
      hojavidaPremium,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, mensaje: 'Error en búsqueda general', error });
  }
});

// ==============================
// Funciones de búsqueda
// ==============================

async function buscarUsuarios(regex) {
  try {
    const usuarios = await Usuario.find({}, 'usuario email role img').or([
      { usuario: regex },
      { email: regex },
    ]);
    return usuarios;
  } catch (error) {
    throw 'Error al cargar usuarios: ' + error;
  }
}

async function buscarOfertas(regex) {
  try {
    const ofertas = await Ofertas.find(
      {},
      'tituloEmpleo horario categorias valor ciudad fechaReporte remuneracion'
    ).or([
      { tituloEmpleo: regex },
      { horario: regex },
      { categorias: regex },
      { ciudad: regex },
      { rating: regex },
    ]);
    return ofertas;
  } catch (error) {
    throw 'Error al cargar ofertas: ' + error;
  }
}

async function buscarOfertasPremium(regex) {
  try {
    const ofertas = await Ofertas.find(
      { tipoPlan: { $ne: 'Free' } },
      'tituloEmpleo horario categorias valor ciudad'
    ).or([
      { tituloEmpleo: regex },
      { horario: regex },
      { categorias: regex },
      { ciudad: regex },
    ]);
    return ofertas;
  } catch (error) {
    throw 'Error al cargar ofertas premium: ' + error;
  }
}

async function buscarHoja(regex) {
  console.log('Buscando hojas con:', regex);
  try {
    const hojas = await Hoja.find(
      {},
      'nombre apellido descripcion categorias ciudad telefonohoja ocupacion rating'
    )
      .populate('usuario img')
      .or([
        { nombre: regex },
        { apellido: regex },
        { descripcion: regex },
        { categorias: regex },
        { ciudad: regex },
        { rating: regex },
      ]);
    return hojas;
  } catch (error) {
    throw 'Error al cargar hojas de vida: ' + error;
  }
}

async function buscarHojaPremium(regex) {
  try {
    const hojas = await Hoja.find(
      { tipoPlan: { $ne: 'Free' } },
      'nombre apellido descripcion categorias ciudad telefonohoja ocupacion'
    )
      .populate('usuario img')
      .or([
        { nombre: regex },
        { apellido: regex },
        { descripcion: regex },
        { categorias: regex },
        { ciudad: regex },
      ]);
    return hojas;
  } catch (error) {
    throw 'Error al cargar hojas de vida premium: ' + error;
  }
}

module.exports = app;
