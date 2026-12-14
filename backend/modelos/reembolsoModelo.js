import {pool} from '../config/bd.js';

export const obtenerReembolsosBD = async () => {
  const [rows] = await pool.query(
    `SELECT
      r.id,
      r.codigo,
      r.solicitud_id,
      r.usuario_id,
      r.total,
      r.estado,
      r.observacion,
      r.activo,
      r.creado_en,
      u.nombre AS solicitante,
      DATE(r.creado_en) AS fecha
     FROM reembolsos r
     LEFT JOIN usuarios u ON r.usuario_id = u.id
     WHERE r.activo = 1
     ORDER BY r.id DESC`
  );
  return rows;
};

export const crearReembolsoBD = async ({
  codigo,
  solicitud_id = null,
  usuario_id = null,
  total = 0,
  estado = 'Pendiente Finanzas',
  observacion = '',
  items = [],
}) => {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();

    let usuarioIdFinal = usuario_id;
    if (!usuarioIdFinal) {
      const [usuarios] = await conexion.query('SELECT id FROM usuarios LIMIT 1');
      usuarioIdFinal = usuarios.length > 0 ? usuarios[0].id : null;
    }

    const [resultado] = await conexion.query(
      `INSERT INTO reembolsos
        (codigo, solicitud_id, usuario_id, total, estado, observacion, activo)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        codigo,
        solicitud_id || null,
        usuarioIdFinal,
        Number(total || 0),
        estado,
        observacion,
      ]
    );

    const reembolsoId = resultado.insertId;

    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        let catalogoIdFinal = item.catalogo_id || null;

        if (!catalogoIdFinal && item.cuenta) {
          const [cats] = await conexion.query(
            'SELECT id FROM catalogos WHERE nombre LIKE ? LIMIT 1',
            [`%${item.cuenta}%`]
          );
          if (cats.length > 0) {
            catalogoIdFinal = cats[0].id;
          }
        }

        const descripcionCompleta = [
          item.classCode ? `[${item.classCode}]` : '',
          item.cuenta ? `(${item.cuenta})` : '',
          item.numComprobante ? `Comp: ${item.numComprobante}` : '',
          item.descripcion || '',
        ]
          .filter(Boolean)
          .join(' ');

        await conexion.query(
          `INSERT INTO reembolso_items
            (reembolso_id, catalogo_id, descripcion, monto, comprobante_nombre, activo)
           VALUES (?, ?, ?, ?, ?, 1)`,
          [
            reembolsoId,
            catalogoIdFinal,
            descripcionCompleta,
            Number(item.monto || 0),
            item.archivo || item.comprobante_nombre || null,
          ]
        );
      }
    }

    await conexion.commit();
    return {
      id: reembolsoId,
      codigo,
      solicitud_id: solicitud_id || null,
      usuario_id: usuarioIdFinal,
      total: Number(total || 0),
      estado,
      observacion,
      detalles: items,
    };
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
};