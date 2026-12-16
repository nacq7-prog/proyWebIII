import { useEffect, useState } from 'react';
import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_URL || 'https://proywebiii.onrender.com';

function Bitacora() {
  const [registros, setRegistros] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      const res = await axios.get(`${API_BASE}/api/auth/bitacora`);
      setRegistros(res.data);
    };
    cargar();
  }, []);

  return (
    <div>
      <h2 style={{ color: '#1e3a8a' }}>Bitácora de Acceso (XAMPP / MySQL)</h2>
      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>IP</th>
              <th>Evento</th>
              <th>Navegador</th>
              <th>Fecha y Hora</th>
            </tr>
          </thead>
          <tbody>
            {registros.map((reg) => (
              <tr key={reg.id}>
                <td>{reg.id}</td>
                <td>{reg.usuario}</td>
                <td>{reg.ip}</td>
                <td>{reg.evento}</td>
                <td style={{ maxWidth: '260px', wordBreak: 'break-word' }}>{reg.browser}</td>
                <td>{new Date(reg.fecha_hora).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Bitacora;