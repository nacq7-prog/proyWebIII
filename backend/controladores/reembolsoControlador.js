import {
  obtenerReembolsosBD,
  crearReembolsoBD,
} from '../modelos/reembolsoModelo.js';

export const listarReembolsos = async (req, res) => {
  try {
    const reembolsos = await obtenerReembolsosBD();
    return res.status(200).json(reembolsos);
  } catch (error) {
    console.error('Error al listar reembolsos:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};

export const registrarReembolso = async (req, res) => {
  try {
    const {
      codigo,
      solicitud_id,
      usuario_id,
      total,
      estado,
      observacion,
      items,
      detalles,
    } = req.body;

    const codigoFinal = codigo || `RMB-${Date.now().toString().slice(-6)}`;

    const creado = await crearReembolsoBD({
      codigo: codigoFinal,
      solicitud_id: solicitud_id || null,
      usuario_id: usuario_id || null,
      total: Number(total || 0),
      estado: estado || 'Pendiente Finanzas',
      observacion: observacion || '',
      items: items || detalles || [],
    });

    return res.status(201).json({
      mensaje: 'Reembolso registrado correctamente',
      reembolso: creado,
    });
  } catch (error) {
    console.error('Error al registrar reembolso:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};