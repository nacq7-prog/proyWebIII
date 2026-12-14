import { pool } from '../config/bd.js';

export const obtenerCatalogosBD = async () => {
  const [rows] = await pool.query(
    'SELECT id, tipo, codigo, nombre, activo FROM catalogos ORDER BY id DESC'
  );
  return rows;
};

export const crearCatalogoBD = async ({
  tipo = 'cuenta',
  codigo,
  nombre,
  activo = 1,
}) => {
  const [resultado] = await pool.query(
    'INSERT INTO catalogos (tipo, codigo, nombre, activo) VALUES (?, ?, ?, ?)',
    [tipo, codigo, nombre, activo ? 1 : 0]
  );

  return {
    id: resultado.insertId,
    tipo,
    codigo,
    nombre,
    activo: activo ? 1 : 0,
  };
};

export const cambiarEstadoCatalogoBD = async (id, activo) => {
  const [resultado] = await pool.query(
    'UPDATE catalogos SET activo = ? WHERE id = ?',
    [activo ? 1 : 0, id]
  );
  return resultado;
};