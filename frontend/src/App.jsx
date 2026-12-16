import { useEffect, useState } from 'react';
import axios from 'axios';
import Login from './pages/Login';
import Menu from './components/Menu';
import Dashboard from './pages/Dashboard';
import Solicitudes from './pages/Solicitudes';
import Reembolsos from './pages/Reembolsos';
import BandejaRevision from './pages/BandejaRevision';
import Catalogos from './pages/Catalogos';
import Reportes from './pages/Reportes';
import Bitacora from './pages/Bitacora';
const API_BASE = import.meta.env.VITE_API_URL || 'https://proywebiii.onrender.com';

const API_SOLICITUDES = `${API_BASE}/api/solicitudes`;
const API_AUTH = `${API_BASE}/api/auth`;

function App() {
  const [usuario, setUsuario] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [solicitudes, setSolicitudes] = useState([]);
  const [reembolsos, setReembolsos] = useState([]);

  const [proyectosClass] = useState([
    'CLASS-001: Protección Infantil IJM',
    'CLASS-002: Fortalecimiento de Justicia',
    'CLASS-003: Operaciones y Administración General',
  ]);

  const [cuentasGlobales, setCuentasGlobales] = useState([
    { id: 1, nombre: '5101 - Pasajes y Viáticos', activa: true },
    { id: 2, nombre: '5102 - Alimentación y Hospitalidad', activa: true },
    { id: 3, nombre: '5103 - Materiales y Suministros', activa: true },
    { id: 4, nombre: '5104 - Alquileres y Eventos', activa: true },
    { id: 5, nombre: '5105 - Servicios Profesionales / Consultoría', activa: true },
  ]);

  const [matrizAsignacion, setMatrizAsignacion] = useState({
    'CLASS-001: Protección Infantil IJM': [
      '5101 - Pasajes y Viáticos',
      '5102 - Alimentación y Hospitalidad',
    ],
    'CLASS-002: Fortalecimiento de Justicia': [
      '5101 - Pasajes y Viáticos',
      '5105 - Servicios Profesionales / Consultoría',
    ],
    'CLASS-003: Operaciones y Administración General': [
      '5103 - Materiales y Suministros',
      '5104 - Alquileres y Eventos',
    ],
  });

const cargarSolicitudes = async (usuarioActual = usuario) => {
  if (!usuarioActual) return;
  try {
    const res = await axios.get(API_SOLICITUDES);
    const normalizadas = res.data.map((item) => ({
      ...item,
      detalle: item.motivo,
      solicitante: item.solicitante || usuarioActual?.nombre || 'Usuario',
    }));
    setSolicitudes(normalizadas);
  } catch (error) {
    console.error('Error al cargar solicitudes:', error);
  }
};

  useEffect(() => {
  if (usuario) {
    cargarSolicitudes(usuario);
  }
}, [usuario]);

  const handleCrearSolicitud = async (nueva) => {
    await axios.post(API_SOLICITUDES, {
      usuarioId: usuario?.id,
      motivo: nueva.detalle,
      monto: nueva.monto,
    });
    await cargarSolicitudes();
  };

  const handleEditarSolicitud = async (id, datos) => {
    await axios.patch(`${API_SOLICITUDES}/${id}`, {
      motivo: datos.detalle,
      monto: datos.monto,
      estado: 'Pendiente',
    });
    await cargarSolicitudes();
  };

  const handleAprobarSolicitud = async (id) => {
    const actual = solicitudes.find((s) => s.id === id);
    if (!actual) return;
    await axios.patch(`${API_SOLICITUDES}/${id}`, {
      motivo: actual.detalle || actual.motivo,
      monto: actual.monto,
      estado: 'Aprobado',
    });
    await cargarSolicitudes();
  };

  const handleObservarSolicitud = async (id) => {
    const actual = solicitudes.find((s) => s.id === id);
    if (!actual) return;
    await axios.patch(`${API_SOLICITUDES}/${id}`, {
      motivo: actual.detalle || actual.motivo,
      monto: actual.monto,
      estado: 'Observado',
    });
    await cargarSolicitudes();
  };

  const handleAnularSolicitud = async (id) => {
    await axios.delete(`${API_SOLICITUDES}/${id}`);
    await cargarSolicitudes();
  };

  const handleCrearReembolso = (nuevoReembolso) => {
    const creado = {
      id: `RMB-${String(reembolsos.length + 1).padStart(4, '0')}`,
      estado: 'Pendiente Finanzas',
      ...nuevoReembolso,
    };
    setReembolsos([creado, ...reembolsos]);
  };

  const handleEditarReembolso = (id, datosEditados) => {
    setReembolsos(
      reembolsos.map((r) =>
        r.id === id ? { ...r, ...datosEditados, estado: 'Pendiente Finanzas' } : r
      )
    );
  };

  const handleAprobarReembolso = (id) => {
    setReembolsos(
      reembolsos.map((r) => (r.id === id ? { ...r, estado: 'Aprobado' } : r))
    );
  };

  const handleObservarReembolso = (id) => {
    setReembolsos(
      reembolsos.map((r) => (r.id === id ? { ...r, estado: 'Observado' } : r))
    );
  };

  const handleAnularReembolso = (id) => {
    setReembolsos(
      reembolsos.map((r) => (r.id === id ? { ...r, estado: 'Anulado' } : r))
    );
  };

  const handleAgregarCuenta = (nuevaCuenta) => {
    setCuentasGlobales((prev) => [...prev, nuevaCuenta]);
  };

  const handleToggleEstadoCuenta = (id) => {
    setCuentasGlobales((prev) =>
      prev.map((c) => (c.id === id ? { ...c, activa: !c.activa } : c))
    );
  };

  const handleGuardarAsignacionClass = (classCode, cuentasSeleccionadas) => {
    setMatrizAsignacion((prev) => ({
      ...prev,
      [classCode]: cuentasSeleccionadas,
    }));
  };

  const handleLogout = async () => {
    if (usuario) {
      try {
        await axios.post(`${API_AUTH}/logout`, {
          usuarioId: usuario.id,
          usuario: usuario.correo,
        });
      } catch (error) {
        console.error('Error al registrar salida:', error);
      }
    }
    setUsuario(null);
    setPage('dashboard');
  };

  if (!usuario) {
    return <Login onLoginSuccess={(u) => setUsuario(u)} />;
  }

  return (
    <div className="main-content" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <Menu page={page} setPage={setPage} usuario={usuario} onLogout={handleLogout} />

      {page === 'dashboard' && (
  <Dashboard
    userRole={usuario.rol}
    userName={usuario.nombre}
    solicitudes={solicitudes}
    reembolsos={reembolsos}
    cuentasGlobales={cuentasGlobales}
  />
)}

      {page === 'solicitudes' && (
        <Solicitudes
          userName={usuario.nombre}
          solicitudes={solicitudes}
          onCrearSolicitud={handleCrearSolicitud}
          onEditarSolicitud={handleEditarSolicitud}
          onAnularSolicitud={handleAnularSolicitud}
        />
      )}

      {page === 'reembolsos' && (
        <Reembolsos
          userName={usuario.nombre}
          reembolsos={reembolsos}
          matrizAsignacion={matrizAsignacion}
          cuentasGlobales={cuentasGlobales}
          proyectosClass={proyectosClass}
          onCrearReembolso={handleCrearReembolso}
          onEditarReembolso={handleEditarReembolso}
          onAnularReembolso={handleAnularReembolso}
        />
      )}

      {page === 'revision' && (usuario.rol === 'Aprobador' || usuario.rol === 'Finanzas') && (
        <BandejaRevision
          solicitudes={solicitudes}
          reembolsos={reembolsos}
          onAprobarSolicitud={handleAprobarSolicitud}
          onObservarSolicitud={handleObservarSolicitud}
          onAprobarReembolso={handleAprobarReembolso}
          onObservarReembolso={handleObservarReembolso}
        />
      )}

      {page === 'catalogos' && usuario.rol === 'Finanzas' && (
        <Catalogos
          cuentasGlobales={cuentasGlobales}
          proyectosClass={proyectosClass}
          matrizAsignacion={matrizAsignacion}
          onAgregarCuenta={handleAgregarCuenta}
          onToggleEstadoCuenta={handleToggleEstadoCuenta}
          onGuardarAsignacionClass={handleGuardarAsignacionClass}
        />
      )}

      {page === 'reportes' && usuario.rol === 'Finanzas' && <Reportes />}

      {page === 'bitacora' && usuario.rol === 'Finanzas' && <Bitacora />}
    </div>
  );
}

export default App;