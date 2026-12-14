import express from 'express';
import {
  registrar,
  login,
  logout,
  listarBitacora,
  recuperar,
  restablecer,
} from '../controladores/authControlador.js';

const rutas = express.Router();

rutas.post('/registro', registrar);
rutas.post('/login', login);
rutas.post('/logout', logout);
rutas.get('/bitacora', listarBitacora);
rutas.post('/recuperar', recuperar);
rutas.post('/restablecer', restablecer);

export default rutas;