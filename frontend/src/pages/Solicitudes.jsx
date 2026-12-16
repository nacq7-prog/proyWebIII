import React, { useState } from 'react';

export default function Solicitudes({
  userName = 'Solicitante',
  solicitudes = [],
  onCrearSolicitud,
  onEditarSolicitud,
  onAnularSolicitud,
}) {
  const [detalleInput, setDetalleInput] = useState('Cash advance ');
  const [montoInput, setMontoInput] = useState('');
  const [editId, setEditId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fechaHoy = new Date().toISOString().split('T')[0];
  const cuentaDefecto = `Cash Advance - ${userName}`;

  const handleGuardar = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!detalleInput.toLowerCase().startsWith('cash advance')) {
      setErrorMsg('El detalle debe comenzar obligatoriamente con la frase "Cash advance..."');
      return;
    }

    const montoNum = parseFloat(montoInput);
    if (isNaN(montoNum) || montoNum <= 0 || montoNum > 10000) {
      setErrorMsg('El monto debe ser mayor a Bs 0 y hasta un máximo de Bs 10,000 BOB.');
      return;
    }

    if (editId) {
      await onEditarSolicitud(editId, {
        detalle: detalleInput,
        monto: montoNum,
      });
      setEditId(null);
    } else {
      await onCrearSolicitud({
        cuenta: cuentaDefecto,
        fecha: fechaHoy,
        detalle: detalleInput,
        monto: montoNum,
      });
    }

    setDetalleInput('Cash advance ');
    setMontoInput('');
  };

  const handleCargarEdicion = (sol) => {
    setEditId(sol.id);
    setDetalleInput(sol.detalle || sol.motivo || 'Cash advance ');
    setMontoInput(sol.monto);
  };

  return (
    <div
      style={{
        maxWidth: '1000px',
        width: '100%',
        margin: '0 auto',
        padding: '0 10px 24px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      <h2 style={{ color: '#1e3a8a' }}>Gestión de Solicitudes y Flujo de Aprobaciones</h2>

      {errorMsg && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            border: '1px solid #f87171',
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '15px',
          }}
        >
          {errorMsg}
        </div>
      )}

      <div className="card-panel" style={{ marginBottom: '24px', boxSizing: 'border-box' }}>
        <h3 style={{ marginTop: 0 }}>
          {editId ? `Corregir y Reenviar Solicitud #${editId}` : 'Nueva Solicitud de Avance de Efectivo'}
        </h3>

        <form
          onSubmit={handleGuardar}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Solicitante:</label>
            <input
              type="text"
              disabled
              value={userName}
              style={{
                width: '100%',
                padding: '8px',
                marginTop: '4px',
                background: '#e2e8f0',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Cuenta Contable:</label>
            <input
              type="text"
              disabled
              value={cuentaDefecto}
              style={{
                width: '100%',
                padding: '8px',
                marginTop: '4px',
                background: '#e2e8f0',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Monto Solicitado (Bs BOB):</label>
            <input
              type="number"
              required
              max="10000"
              placeholder="Ej. 500"
              value={montoInput}
              onChange={(e) => setMontoInput(e.target.value)}
              style={{ width: '100%', padding: '8px', marginTop: '4px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Fecha de Emisión:</label>
            <input
              type="date"
              disabled
              value={fechaHoy}
              style={{
                width: '100%',
                padding: '8px',
                marginTop: '4px',
                background: '#e2e8f0',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', minWidth: 0 }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Detalle / Concepto:</label>
            <input
              type="text"
              required
              value={detalleInput}
              onChange={(e) => setDetalleInput(e.target.value)}
              style={{ width: '100%', padding: '8px', marginTop: '4px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn-primary">
              {editId ? 'Reenviar a Revisión' : 'Generar Solicitud'}
            </button>

            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setDetalleInput('Cash advance ');
                  setMontoInput('');
                }}
                style={{
                  backgroundColor: '#64748b',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                Cancelar Edición
              </button>
            )}
          </div>
        </form>
      </div>

      <h3>Solicitudes Registradas</h3>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: '540px', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Código</th>
              <th>Detalle</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {solicitudes.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#64748b' }}>
                  No hay solicitudes registradas.
                </td>
              </tr>
            ) : (
              solicitudes.map((s) => {
                const textoDetalle = s.detalle || s.motivo;
                const esObservado = String(s.estado).includes('Observado');
                const esModificable = s.estado !== 'Aprobado';

                return (
                  <tr key={s.id}>
                    <td><strong>{s.codigo || s.id}</strong></td>
                    <td>{textoDetalle}</td>
                    <td><strong>Bs {Number(s.monto).toFixed(2)} BOB</strong></td>
                    <td>
                      <span
                        className={
                          s.estado === 'Aprobado'
                            ? 'badge-approved'
                            : esObservado
                            ? 'badge-observed'
                            : 'badge-pending'
                        }
                      >
                        {s.estado}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {esObservado && (
                        <button
                          type="button"
                          onClick={() => handleCargarEdicion(s)}
                          style={{
                            backgroundColor: '#d97706',
                            color: '#fff',
                            border: 'none',
                            padding: '5px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          Corregir
                        </button>
                      )}

                      {esModificable && (
                        <button
                          type="button"
                          onClick={() => onAnularSolicitud(s.id)}
                          style={{
                            backgroundColor: '#dc2626',
                            color: '#fff',
                            border: 'none',
                            padding: '5px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          Anular
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}