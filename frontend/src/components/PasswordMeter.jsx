export function evaluarFuerzaPassword(password) {
  let puntaje = 0;
  if (password.length >= 8) puntaje++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) puntaje++;
  if (/\d/.test(password)) puntaje++;
  if (/[^A-Za-z0-9]/.test(password)) puntaje++;

  if (puntaje <= 1) return { nivel: 'Débil', color: '#dc2626' };
  if (puntaje <= 3) return { nivel: 'Intermedia', color: '#d97706' };
  return { nivel: 'Fuerte', color: '#16a34a' };
}

function PasswordMeter({ password }) {
  if (!password) return null;
  const { nivel, color } = evaluarFuerzaPassword(password);

  return (
    <div style={{ marginTop: '6px', fontSize: '0.9rem' }}>
      Seguridad de contraseña: <strong style={{ color }}>{nivel}</strong>
    </div>
  );
}

export default PasswordMeter;