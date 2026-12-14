import { pool } from '../config/bd.js';

export const buscarUsuarioPorCorreo = async (correo) => {
  const [filas] = await pool.query(
    'SELECT * FROM usuarios WHERE correo = ? AND activo = 1',
    [correo]
  );
  return filas[0];
};

export const crearUsuario = async ({ nombre, correo, passwordHash, rol }) => {
  const [res] = await pool.query(
    'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, ?)',
    [nombre, correo, passwordHash, rol || 'Solicitante']
  );
  return { id: res.insertId, nombre, correo, rol: rol || 'Solicitante' };
};

export const actualizarIntentoFallido = async (id, intentos, bloqueadoHasta) => {
  await pool.query(
    'UPDATE usuarios SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id = ?',
    [intentos, bloqueadoHasta, id]
  );
};

export const reiniciarIntentos = async (id) => {
  await pool.query(
    'UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = ?',
    [id]
  );
};

export const registrarBitacora = async ({ usuarioId, usuario, ip, evento, browser }) => {
  await pool.query(
    'INSERT INTO bitacora_acceso (usuario_id, usuario, ip, evento, browser) VALUES (?, ?, ?, ?, ?)',
    [usuarioId || null, usuario, ip, evento, browser]
  );
};

export const obtenerBitacora = async () => {
  const [filas] = await pool.query(
    'SELECT id, usuario, ip, evento, browser, fecha_hora FROM bitacora_acceso ORDER BY fecha_hora DESC'
  );
  return filas;
};

export const actualizarPasswordUsuario = async (id, passwordHash) => {
  const [resultado] = await pool.query(
    'UPDATE usuarios SET password_hash = ?, intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = ?',
    [passwordHash, id]
  );
  return resultado;
};