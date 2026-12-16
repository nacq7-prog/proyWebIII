import { useState } from 'react';
import axios from 'axios';
import PasswordMeter, { evaluarFuerzaPassword } from '../components/PasswordMeter';
const API_BASE = import.meta.env.VITE_API_URL || 'https://proywebiii.onrender.com';
const API_AUTH = `${API_BASE}/api/auth`;

function generarCaptcha() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  return { pregunta: `${a} + ${b}`, respuesta: String(a + b) };
}

function Login({ onLoginSuccess }) {
  const [modo, setModo] = useState('login'); 
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [rol, setRol] = useState('Solicitante');
  const [captcha, setCaptcha] = useState(() => generarCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [pasoRecuperacion, setPasoRecuperacion] = useState('correo'); // 'correo' | 'codigo'
  const [codigoCorreo, setCodigoCorreo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [mostrarNuevaPassword, setMostrarNuevaPassword] = useState(false);

  const refrescarCaptcha = () => {
    setCaptcha(generarCaptcha());
    setCaptchaInput('');
  };

  const manejarLogin = async (e) => {
    e.preventDefault();
    setMensaje('');

    if (captchaInput.trim() !== captcha.respuesta) {
      setMensaje('El CAPTCHA es incorrecto. Intenta nuevamente.');
      refrescarCaptcha();
      return;
    }

    try {
      const res = await axios.post(`${API_AUTH}/login`, { correo, password });
      refrescarCaptcha();
      onLoginSuccess(res.data.usuario);
    } catch (error) {
      refrescarCaptcha();
      setMensaje(error.response?.data?.mensaje || 'Error al iniciar sesión');
    }
  };

  const manejarRegistro = async (e) => {
    e.preventDefault();
    setMensaje('');

    const fuerza = evaluarFuerzaPassword(password);
    if (fuerza.nivel === 'Débil') {
      setMensaje('Elige una contraseña más segura (Intermedia o Fuerte, mínimo 8 caracteres).');
      return;
    }

    try {
      await axios.post(`${API_AUTH}/registro`, { nombre, correo, password, rol });
      setMensaje('Usuario registrado. Ahora puedes iniciar sesión.');
      setPassword('');
      setModo('login');
    } catch (error) {
      setMensaje(error.response?.data?.mensaje || 'Error al registrar usuario');
    }
  };

  const manejarEnviarCorreoRecuperacion = async (e) => {
    e.preventDefault();
    setMensaje('');

    if (!correo.trim()) {
      setMensaje('Ingresa tu correo electrónico para recuperar tu contraseña.');
      return;
    }

    try {
      const res = await axios.post(`${API_AUTH}/recuperar`, { correo: correo.trim() });
      setPasoRecuperacion('codigo');
      setMensaje(
        res.data?.mensaje ||
          `Se envió un código de recuperación a ${correo.trim()}. Ingresa el código y tu nueva contraseña.`
      );
    } catch (error) {
      setPasoRecuperacion('codigo');
      setMensaje(
        error.response?.data?.mensaje ||
          `Solicitud de recuperación iniciada para ${correo.trim()}. Ingresa el código enviado a tu correo y tu nueva contraseña.`
      );
    }
  };

  const manejarRestablecerPassword = async (e) => {
    e.preventDefault();
    setMensaje('');

    const fuerza = evaluarFuerzaPassword(nuevaPassword);
    if (fuerza.nivel === 'Débil') {
      setMensaje('La nueva contraseña debe ser Intermedia o Fuerte (mínimo 8 caracteres).');
      return;
    }

    try {
      const res = await axios.post(`${API_AUTH}/restablecer`, {
        correo: correo.trim(),
        codigo: codigoCorreo.trim(),
        nuevaPassword,
      });
      setMensaje(res.data?.mensaje || 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.');
      setPassword('');
      setNuevaPassword('');
      setCodigoCorreo('');
      setPasoRecuperacion('correo');
      setModo('login');
    } catch (error) {
      setMensaje(error.response?.data?.mensaje || 'No se pudo restablecer la contraseña.');
    }
  };

  return (
    <div className="card-panel" style={{ maxWidth: '430px', margin: '36px auto' }}>
      <h2 style={{ marginTop: 0 }}>SGC - ONG</h2>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setModo('login');
            setMensaje('');
          }}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => {
            setModo('registro');
            setMensaje('');
          }}
        >
          Registrarse
        </button>
        <button
          type="button"
          onClick={() => {
            setModo('recuperar');
            setPasoRecuperacion('correo');
            setMensaje('');
          }}
        >
          Recuperar contraseña
        </button>
      </div>

      {modo === 'login' && (
        <form onSubmit={manejarLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            style={{ padding: '8px' }}
          />

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type={mostrarPassword ? 'text' : 'password'}
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '8px 38px 8px 8px', width: '100%', boxSizing: 'border-box' }}
            />
            <button
              type="button"
              onClick={() => setMostrarPassword((prev) => !prev)}
              aria-label="Mostrar u ocultar contraseña"
              style={ojitoStyle}
            >
              {mostrarPassword ? '🙈' : '👁️'}
            </button>
          </div>

          <div style={{ backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '6px' }}>
            <label style={{ display: 'block', marginBottom: '6px' }}>
              CAPTCHA: ¿Cuánto es <strong>{captcha.pregunta}</strong>?
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Respuesta"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                required
                style={{ padding: '6px', flex: 1 }}
              />
              <button type="button" onClick={refrescarCaptcha}>
                Cambiar
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Ingresar
          </button>
        </form>
      )}

      {modo === 'registro' && (
        <form onSubmit={manejarRegistro} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            placeholder="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
          <div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Contraseña (mín. 8 caracteres)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ padding: '8px 38px 8px 8px', width: '100%', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-label="Mostrar u ocultar contraseña"
                style={ojitoStyle}
              >
                {mostrarPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <PasswordMeter password={password} />
          </div>
          <select value={rol} onChange={(e) => setRol(e.target.value)} style={{ padding: '8px' }}>
            <option value="Solicitante">Solicitante</option>
            <option value="Aprobador">Aprobador</option>
            <option value="Finanzas">Finanzas</option>
          </select>
          <button type="submit" className="btn-primary">
            Crear cuenta
          </button>
        </form>
      )}

      {modo === 'recuperar' && pasoRecuperacion === 'correo' && (
        <form
          onSubmit={manejarEnviarCorreoRecuperacion}
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
            Escribe el correo asociado a tu cuenta para enviarte el código de recuperación:
          </p>
          <input
            type="email"
            placeholder="Correo electrónico registrado"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
          <button type="submit" className="btn-primary">
            Enviar enlace / código al correo
          </button>
        </form>
      )}

      {modo === 'recuperar' && pasoRecuperacion === 'codigo' && (
        <form
          onSubmit={manejarRestablecerPassword}
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          <input
            type="email"
            value={correo}
            disabled
            style={{ padding: '8px', backgroundColor: '#e2e8f0' }}
          />
          <input
            type="text"
            placeholder="Código recibido en tu correo"
            value={codigoCorreo}
            onChange={(e) => setCodigoCorreo(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
          <div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={mostrarNuevaPassword ? 'text' : 'password'}
                placeholder="Nueva contraseña"
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
                required
                style={{ padding: '8px 38px 8px 8px', width: '100%', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setMostrarNuevaPassword((prev) => !prev)}
                aria-label="Mostrar u ocultar nueva contraseña"
                style={ojitoStyle}
              >
                {mostrarNuevaPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <PasswordMeter password={nuevaPassword} />
          </div>
          <button type="submit" className="btn-primary">
            Guardar nueva contraseña
          </button>
          <button
            type="button"
            onClick={() => setPasoRecuperacion('correo')}
            style={{ background: 'transparent', border: 'none', color: '#4f46e5', cursor: 'pointer' }}
          >
            Cambiar correo
          </button>
        </form>
      )}

      {mensaje && <p style={{ marginTop: '12px', color: '#1e293b', fontSize: '13.5px' }}>{mensaje}</p>}
    </div>
  );
}

const ojitoStyle = {
  position: 'absolute',
  right: '6px',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  fontSize: '16px',
  padding: '4px',
  lineHeight: 1,
};

export default Login;