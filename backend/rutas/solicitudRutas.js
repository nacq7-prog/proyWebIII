import express from 'express';
import { listar, obtenerUno, crear, actualizar, eliminar } from '../controladores/solicitudControlador.js';

const rutas = express.Router();

rutas.get('/', listar);
rutas.get('/:id', obtenerUno);
rutas.post('/', crear);
rutas.patch('/:id', actualizar);
rutas.delete('/:id', eliminar);

export default rutas;