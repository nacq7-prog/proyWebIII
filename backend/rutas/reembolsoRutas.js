import express from 'express';
import {
  listarReembolsos,
  registrarReembolso,
} from '../controladores/reembolsoControlador.js';

const rutas = express.Router();

rutas.get('/', listarReembolsos);
rutas.post('/', registrarReembolso);

export default rutas;