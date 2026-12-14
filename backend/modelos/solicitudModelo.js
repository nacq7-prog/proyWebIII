import { pool } from '../config/bd.js';

export const obtenerSolicitudes = async () => {
  const [filas] = await pool.query(
    `SELECT s.id, s.codigo, s.usuario_id, u.nombre AS solicitante, s.motivo, s.monto, s.estado, s.creado_en
     FROM solicitudes s
     LEFT JOIN usuarios u ON s.usuario_id = u.id
     WHERE s.activo = 1
     ORDER BY s.id DESC`
  );
  return filas;
};

export const obtenerSolicitudPorId = async (id) => {
  const [filas] = await pool.query(
    'SELECT * FROM solicitudes WHERE id = ? AND activo = 1',
    [id]
  );
  return filas[0];
};

export const crearSolicitud = async ({ usuarioId, motivo, monto }) => {
  const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM solicitudes');
  const siguienteNumero = Number(countRows[0].total) + 1;
  const codigo = `RMB-${String(siguienteNumero).padStart(4, '0')}`;

  const [res] = await pool.query(
    'INSERT INTO solicitudes (codigo, usuario_id, motivo, monto, estado, activo) VALUES (?, ?, ?, ?, ?, 1)',
    [codigo, usuarioId, motivo, monto, 'Pendiente']
  );

  return {
    id: res.insertId,
    codigo,
    usuario_id: usuarioId,
    motivo,
    monto,
    estado: 'Pendiente',
    activo: 1
  };
};

export const actualizarSolicitud = async (id, { motivo, monto, estado }) => {
  await pool.query(
    'UPDATE solicitudes SET motivo = ?, monto = ?, estado = ? WHERE id = ? AND activo = 1',
    [motivo, monto, estado, id]
  );
  return await obtenerSolicitudPorId(id);
};

export const eliminarSolicitudLogica = async (id) => {
  const [res] = await pool.query(
    'UPDATE solicitudes SET activo = 0 WHERE id = ? AND activo = 1',
    [id]
  );
  return res.affectedRows > 0;
};