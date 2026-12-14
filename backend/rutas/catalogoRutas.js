import express from 'express';
import {
  listarCatalogos,
  registrarCatalogo,
  actualizarEstadoCatalogo,
} from '../controladores/catalogoControlador.js';

const rutas = express.Router();

rutas.get('/', listarCatalogos);
rutas.post('/', registrarCatalogo);
rutas.patch('/:id/estado', actualizarEstadoCatalogo);

export default rutas;