import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { check, validationResult } from 'express-validator';
import {
  buscarUsuarioPorCorreo,
  crearUsuario,
  actualizarIntentoFallido,
  reiniciarIntentos,
  registrarBitacora,
  obtenerBitacora,
  actualizarPasswordUsuario,
} from '../modelos/usuarioModelo.js';

const MAX_INTENTOS = 3;
const MINUTOS_BLOQUEO = 15;
const codigosRecuperacion = new Map();

const obtenerIpCliente = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || '127.0.0.1';
};

const crearTransportadorCorreo = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const registrar = async (req, res) => {
  try {
    await check('nombre').notEmpty().withMessage('El nombre es obligatorio').run(req);
    await check('correo').isEmail().withMessage('Correo no válido').run(req);
    await check('password')
      .isLength({ min: 8 })
      .withMessage('La contraseña debe tener al menos 8 caracteres')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { nombre, correo, password, rol } = req.body;
    const existente = await buscarUsuarioPorCorreo(correo);
    if (existente) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const nuevo = await crearUsuario({ nombre, correo, passwordHash, rol });
    return res.status(201).json({ mensaje: 'Usuario registrado', usuario: nuevo });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    await check('correo').isEmail().withMessage('Correo no válido').run(req);
    await check('password').notEmpty().withMessage('La contraseña es obligatoria').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { correo, password } = req.body;
    const usuario = await buscarUsuarioPorCorreo(correo);

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > new Date()) {
      return res.status(423).json({
        mensaje: 'Cuenta bloqueada por intentos fallidos',
        bloqueadoHasta: usuario.bloqueado_hasta,
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValido) {
      const nuevosIntentos = usuario.intentos_fallidos + 1;
      let bloqueadoHasta = null;

      if (nuevosIntentos >= MAX_INTENTOS) {
        bloqueadoHasta = new Date(Date.now() + MINUTOS_BLOQUEO * 60 * 1000);
      }

      await actualizarIntentoFallido(usuario.id, nuevosIntentos, bloqueadoHasta);

      return res.status(401).json({
        mensaje: bloqueadoHasta
          ? `Se superaron los ${MAX_INTENTOS} intentos. Bloqueado por ${MINUTOS_BLOQUEO} minutos.`
          : `Contraseña incorrecta. Intento ${nuevosIntentos} de ${MAX_INTENTOS}.`,
      });
    }

    await reiniciarIntentos(usuario.id);

    await registrarBitacora({
      usuarioId: usuario.id,
      usuario: usuario.correo,
      ip: obtenerIpCliente(req),
      evento: 'ingreso',
      browser: req.headers['user-agent'] || 'Desconocido',
    });

    return res.status(200).json({
      mensaje: 'Ingreso exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { usuarioId, usuario } = req.body;
    await registrarBitacora({
      usuarioId,
      usuario: usuario || 'usuario',
      ip: obtenerIpCliente(req),
      evento: 'salida',
      browser: req.headers['user-agent'] || 'Desconocido',
    });
    return res.status(200).json({ mensaje: 'Salida registrada en bitácora' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const recuperar = async (req, res) => {
  try {
    await check('correo').isEmail().withMessage('Correo no válido').run(req);
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array()[0].msg });
    }

    const { correo } = req.body;
    const correoLimpio = correo.trim().toLowerCase();
    const usuario = await buscarUsuarioPorCorreo(correoLimpio);

    if (!usuario) {
      return res.status(404).json({ mensaje: 'No existe un usuario registrado con ese correo.' });
    }

    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    codigosRecuperacion.set(correoLimpio, {
      codigo,
      expiraEn: Date.now() + 15 * 60 * 1000,
    });

    console.log(`[RECUPERAR] Correo: ${correoLimpio} | Código: ${codigo}`);

    const transporter = crearTransportadorCorreo();
    await transporter.sendMail({
      from: `"SGC - ONG" <${process.env.EMAIL_USER}>`,
      to: correoLimpio,
      subject: 'Código de recuperación de contraseña - SGC ONG',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h3>Recuperación de contraseña</h3>
          <p>Hola <strong>${usuario.nombre}</strong>,</p>
          <p>Tu código de verificación es:</p>
          <p style="font-size: 22px; font-weight: bold; letter-spacing: 3px; color: #4f46e5;">${codigo}</p>
          <p>Este código vence en 15 minutos.</p>
        </div>
      `,
    });

    return res.status(200).json({
      mensaje: `Se envió un código de verificación a ${correoLimpio}. Revisa tu bandeja o spam.`,
    });
  } catch (error) {
    console.error('Error al enviar correo de recuperación:', error);
    return res.status(500).json({
      mensaje: 'No se pudo enviar el correo. Verifica EMAIL_USER y EMAIL_PASS en tu backend.',
    });
  }
};

export const restablecer = async (req, res) => {
  try {
    await check('correo').isEmail().withMessage('Correo no válido').run(req);
    await check('codigo').notEmpty().withMessage('El código es obligatorio').run(req);
    await check('nuevaPassword')
      .isLength({ min: 8 })
      .withMessage('La nueva contraseña debe tener al menos 8 caracteres')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array()[0].msg });
    }

    const { correo, codigo, nuevaPassword } = req.body;
    const correoLimpio = correo.trim().toLowerCase();
    const registro = codigosRecuperacion.get(correoLimpio);

    if (!registro || registro.codigo !== codigo.trim()) {
      return res.status(400).json({ mensaje: 'El código de verificación es incorrecto.' });
    }

    if (Date.now() > registro.expiraEn) {
      codigosRecuperacion.delete(correoLimpio);
      return res.status(400).json({ mensaje: 'El código ha expirado. Solicita uno nuevo.' });
    }

    const usuario = await buscarUsuarioPorCorreo(correoLimpio);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    const passwordHash = await bcrypt.hash(nuevaPassword, 10);
    await actualizarPasswordUsuario(usuario.id, passwordHash);
    codigosRecuperacion.delete(correoLimpio);

    await registrarBitacora({
      usuarioId: usuario.id,
      usuario: usuario.correo,
      ip: obtenerIpCliente(req),
      evento: 'recuperacion_password',
      browser: req.headers['user-agent'] || 'Desconocido',
    });

    return res.status(200).json({
      mensaje: 'Contraseña actualizada con éxito. Ya puedes iniciar sesión.',
    });
  } catch (error) {
    console.error('Error al restablecer contraseña:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};

export const listarBitacora = async (req, res) => {
  try {
    const registros = await obtenerBitacora();
    return res.status(200).json(registros);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};