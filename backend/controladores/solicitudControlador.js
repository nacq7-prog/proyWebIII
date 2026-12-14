import { check, validationResult } from 'express-validator';
import {
  obtenerSolicitudes,
  obtenerSolicitudPorId,
  crearSolicitud,
  actualizarSolicitud,
  eliminarSolicitudLogica
} from '../modelos/solicitudModelo.js';

export const listar = async (req, res) => {
  try {
    const datos = await obtenerSolicitudes();
    return res.status(200).json(datos);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const obtenerUno = async (req, res) => {
  try {
    const solicitud = await obtenerSolicitudPorId(req.params.id);
    if (!solicitud) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }
    return res.status(200).json(solicitud);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const crear = async (req, res) => {
  try {
    await check('usuarioId').notEmpty().withMessage('El usuario es obligatorio').run(req);
    await check('motivo').notEmpty().withMessage('El motivo es obligatorio').run(req);
    await check('monto')
      .isFloat({ gt: 0 })
      .withMessage('El monto debe ser mayor a 0')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const nueva = await crearSolicitud(req.body);
    return res.status(201).json({ mensaje: 'Solicitud creada', solicitud: nueva });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const actualizar = async (req, res) => {
  try {
    const actual = await obtenerSolicitudPorId(req.params.id);
    if (!actual) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }

    if (actual.estado === 'Aprobado') {
      return res.status(409).json({
        mensaje: 'No se puede modificar una solicitud que ya está Aprobada'
      });
    }

    await check('motivo').notEmpty().withMessage('El motivo es obligatorio').run(req);
    await check('monto')
      .isFloat({ gt: 0 })
      .withMessage('El monto debe ser mayor a 0')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const datosActualizar = {
      motivo: req.body.motivo,
      monto: req.body.monto,
      estado: req.body.estado || actual.estado
    };

    const actualizada = await actualizarSolicitud(req.params.id, datosActualizar);
    return res.status(200).json({ mensaje: 'Solicitud actualizada', solicitud: actualizada });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const eliminar = async (req, res) => {
  try {
    const eliminada = await eliminarSolicitudLogica(req.params.id);
    if (!eliminada) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada o ya eliminada' });
    }
    return res.status(200).json({ mensaje: 'Solicitud eliminada' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};