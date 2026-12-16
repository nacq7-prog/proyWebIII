import React, { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://proywebiii.onrender.com';
const API_CATALOGOS = `${API_BASE}/api/catalogos`;

export default function Catalogos({
  cuentasGlobales = [],
  proyectosClass = [],
  matrizAsignacion = {},
  onAgregarCuenta,
  onToggleEstadoCuenta,
  onGuardarAsignacionClass,
}) {
  const [selectedClass, setSelectedClass] = useState(proyectosClass[0] || '');
  const [nuevaCuentaCodigo, setNuevaCuentaCodigo] = useState('');
  const [nuevaCuentaNombre, setNuevaCuentaNombre] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [exitoMsg, setExitoMsg] = useState('');
  const [guardando, setGuardando] = useState(false);

  const proyectoActivo = selectedClass || proyectosClass[0] || '';
  const cuentasAsignadasActuales = matrizAsignacion[proyectoActivo] || [];

  const handleCrearCuenta = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setExitoMsg('');

    if (!nuevaCuentaCodigo.trim() || !nuevaCuentaNombre.trim()) {
      setErrorMsg('Debe ingresar el código y el nombre de la cuenta.');
      return;
    }

    const codigoLimpio = nuevaCuentaCodigo.trim();
    const nombreCompleto = `${codigoLimpio} - ${nuevaCuentaNombre.trim()}`;

    if (cuentasGlobales.some((c) => c.nombre === nombreCompleto)) {
      setErrorMsg('La cuenta contable ya existe.');
      return;
    }

    setGuardando(true);
    try {
      const resp = await fetch(API_CATALOGOS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'cuenta',
          codigo: codigoLimpio,
          nombre: nombreCompleto,
          activo: 1,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(
          data.mensaje || 'No se pudo guardar la cuenta en la base de datos.'
        );
        setGuardando(false);
        return;
      }

      if (onAgregarCuenta) {
        onAgregarCuenta({
          id: data.catalogo?.id || Date.now(),
          nombre: nombreCompleto,
          activa: true,
        });
      }

      setExitoMsg(`Cuenta "${nombreCompleto}" guardada en MySQL.`);
      setNuevaCuentaCodigo('');
      setNuevaCuentaNombre('');
    } catch (error) {
       setErrorMsg(
  'Error de conexión con el servidor (https://proywebiii.onrender.com). Verifica que el backend esté encendido.'
);
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleEstado = async (cuenta) => {
    setErrorMsg('');
    const nuevoEstado = !cuenta.activa;

    try {
      await fetch(`${API_CATALOGOS}/${cuenta.id}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: nuevoEstado ? 1 : 0 }),
      });
    } catch (error) {
      console.error('Error al actualizar estado en BD:', error);
    }

    if (onToggleEstadoCuenta) {
      onToggleEstadoCuenta(cuenta.id);
    }
  };

  const handleToggleCuentaClass = (cuentaNombre) => {
    if (!proyectoActivo) return;

    let nuevasAsignadas;
    if (cuentasAsignadasActuales.includes(cuentaNombre)) {
      nuevasAsignadas = cuentasAsignadasActuales.filter(
        (c) => c !== cuentaNombre
      );
    } else {
      nuevasAsignadas = [...cuentasAsignadasActuales, cuentaNombre];
    }
    onGuardarAsignacionClass(proyectoActivo, nuevasAsignadas);
  };

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
      <h2 style={{ color: '#1e3a8a', marginBottom: '6px' }}>
        Catálogos Contables y Matriz Class ↔ Cuentas
      </h2>
      <p
        style={{
          color: '#64748b',
          fontSize: '14px',
          marginTop: 0,
          marginBottom: '18px',
        }}
      >
        Administra la lista general de cuentas y restringe qué cuentas están
        autorizadas para cada proyecto / Class.
      </p>

      {errorMsg && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            border: '1px solid #f87171',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        >
          ⚠️ {errorMsg}
        </div>
      )}

      {exitoMsg && (
        <div
          style={{
            backgroundColor: '#dcfce7',
            color: '#15803d',
            border: '1px solid #4ade80',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        >
          ✅ {exitoMsg}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px',
        }}
      >
        <div className="card-panel">
          <h3
            style={{
              marginTop: 0,
              borderBottom: '1px solid var(--border)',
              paddingBottom: '8px',
            }}
          >
            1. Catálogo General de Cuentas
          </h3>

          <form
            onSubmit={handleCrearCuenta}
            style={{
              marginBottom: '16px',
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <input
              type="text"
              placeholder="Código (Ej. 5106)"
              value={nuevaCuentaCodigo}
              onChange={(e) => setNuevaCuentaCodigo(e.target.value)}
              style={{ flex: '1 1 110px', padding: '8px' }}
            />
            <input
              type="text"
              placeholder="Nombre de la Cuenta"
              value={nuevaCuentaNombre}
              onChange={(e) => setNuevaCuentaNombre(e.target.value)}
              style={{ flex: '2 1 180px', padding: '8px' }}
            />
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : '+ Crear'}
            </button>
          </form>

          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Cuenta Contable</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {cuentasGlobales.map((c) => (
                  <tr key={c.id} style={{ opacity: c.activa ? 1 : 0.55 }}>
                    <td>
                      <strong>{c.nombre}</strong>
                    </td>
                    <td>
                      <span
                        className={c.activa ? 'badge-approved' : 'badge-observed'}
                      >
                        {c.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleEstado(c)}
                        style={{
                          backgroundColor: c.activa ? '#dc2626' : '#10b981',
                          color: '#ffffff',
                          border: 'none',
                          padding: '5px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        {c.activa ? 'Dar de Baja' : 'Dar de Alta'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-panel">
          <h3
            style={{
              marginTop: 0,
              borderBottom: '1px solid var(--border)',
              paddingBottom: '8px',
            }}
          >
            2. Asignación por Class / Proyecto
          </h3>

          <div style={{ marginBottom: '14px' }}>
            <label
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                display: 'block',
                marginBottom: '4px',
              }}
            >
              Seleccione el Class / Proyecto:
            </label>
            <select
              value={proyectoActivo}
              onChange={(e) => setSelectedClass(e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '6px' }}
            >
              {proyectosClass.map((p, idx) => (
                <option key={idx} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: '12px', color: '#64748b', marginTop: 0 }}>
            Marca únicamente las cuentas contables que los solicitantes de este
            proyecto podrán utilizar:
          </p>

          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid var(--border)',
              padding: '10px',
              borderRadius: '8px',
              maxHeight: '250px',
              overflowY: 'auto',
            }}
          >
            {cuentasGlobales
              .filter((c) => c.activa)
              .map((c) => {
                const estaAsignada = cuentasAsignadasActuales.includes(
                  c.nombre
                );
                return (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 4px',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <span style={{ fontSize: '13px' }}>{c.nombre}</span>
                    <input
                      type="checkbox"
                      checked={estaAsignada}
                      onChange={() => handleToggleCuentaClass(c.nombre)}
                      style={{ cursor: 'pointer', transform: 'scale(1.15)' }}
                    />
                  </div>
                );
              })}
          </div>

          <div
            style={{
              marginTop: '12px',
              padding: '10px',
              backgroundColor: '#eff6ff',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#1e40af',
            }}
          >
            Cuentas habilitadas para <strong>{proyectoActivo}</strong>:{' '}
            <strong>{cuentasAsignadasActuales.length}</strong> de{' '}
            {cuentasGlobales.filter((c) => c.activa).length}
          </div>
        </div>
      </div>
    </div>
  );
}