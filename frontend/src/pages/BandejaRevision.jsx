import React, { useState } from 'react';

export default function BandejaRevision({
  solicitudes = [],
  reembolsos = [],
  onAprobarSolicitud,
  onObservarSolicitud,
  onAprobarReembolso,
  onObservarReembolso,
}) {
  const [tipoVista, setTipoVista] = useState('solicitudes');
  const [reembolsoExpandido, setReembolsoExpandido] = useState(null);

  const solicitudesPendientes = solicitudes.filter(
    (s) => s.estado === 'Pendiente Finanzas' || s.estado === 'Pendiente'
  );

  const reembolsosPendientes = reembolsos.filter(
    (r) => r.estado === 'Pendiente Finanzas' || r.estado === 'Pendiente'
  );

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
      <h2 style={{ color: '#1e3a8a', marginBottom: '6px' }}>
        Bandeja de Revisión y Auditoría
      </h2>
      <p style={{ color: '#64748b', fontSize: '14px', marginTop: 0 }}>
        Valida montos, cuentas contables y comprobantes/facturas adjuntos antes de aprobar u observar.
      </p>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setTipoVista('solicitudes')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 'bold',
            cursor: 'pointer',
            backgroundColor: tipoVista === 'solicitudes' ? '#4f46e5' : '#e2e8f0',
            color: tipoVista === 'solicitudes' ? '#ffffff' : '#334155',
          }}
        >
          Avances de Efectivo ({solicitudesPendientes.length})
        </button>

        <button
          type="button"
          onClick={() => setTipoVista('reembolsos')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 'bold',
            cursor: 'pointer',
            backgroundColor: tipoVista === 'reembolsos' ? '#4f46e5' : '#e2e8f0',
            color: tipoVista === 'reembolsos' ? '#ffffff' : '#334155',
          }}
        >
          Reembolsos y Rendiciones ({reembolsosPendientes.length})
        </button>
      </div>

      {tipoVista === 'solicitudes' && (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Solicitante</th>
                <th>Cuenta Contable</th>
                <th>Detalle</th>
                <th>Monto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesPendientes.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                    No hay solicitudes de avance pendientes de revisión.
                  </td>
                </tr>
              ) : (
                solicitudesPendientes.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.codigo || s.id}</strong></td>
                    <td>{s.solicitante || 'Usuario'}</td>
                    <td style={{ fontSize: '12px', color: '#475569' }}>
                      {s.cuenta || `Cash Advance - ${s.solicitante || 'Usuario'}`}
                    </td>
                    <td>{s.detalle || s.motivo}</td>
                    <td><strong>Bs {Number(s.monto).toFixed(2)} BOB</strong></td>
                    <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => onAprobarSolicitud(s.id)}
                        style={{
                          backgroundColor: '#10b981',
                          color: '#ffffff',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        onClick={() => onObservarSolicitud(s.id)}
                        style={{
                          backgroundColor: '#f59e0b',
                          color: '#ffffff',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        Observar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tipoVista === 'reembolsos' && (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Solicitante</th>
                <th>Fecha</th>
                <th>Líneas de Gasto</th>
                <th>Monto Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reembolsosPendientes.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                    No hay reembolsos ni rendiciones pendientes de revisión.
                  </td>
                </tr>
              ) : (
                reembolsosPendientes.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr>
                      <td><strong>{r.id}</strong></td>
                      <td>{r.solicitante}</td>
                      <td>{r.fecha}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            setReembolsoExpandido(
                              reembolsoExpandido === r.id ? null : r.id
                            )
                          }
                          style={{
                            backgroundColor: '#0284c7',
                            color: '#ffffff',
                            border: 'none',
                            padding: '5px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          {reembolsoExpandido === r.id
                            ? 'Ocultar Detalle'
                            : `Ver ${r.detalles ? r.detalles.length : 1} Ítem(s)`}
                        </button>
                      </td>
                      <td><strong>{Number(r.total).toFixed(2)}</strong></td>
                      <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => onAprobarReembolso(r.id)}
                          style={{
                            backgroundColor: '#10b981',
                            color: '#ffffff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() => onObservarReembolso(r.id)}
                          style={{
                            backgroundColor: '#f59e0b',
                            color: '#ffffff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          Observar
                        </button>
                      </td>
                    </tr>

                    {reembolsoExpandido === r.id && (
                      <tr>
                        <td colSpan="6" style={{ backgroundColor: '#f1f5f9', padding: '16px' }}>
                          <h4 style={{ margin: '0 0 10px 0', color: '#1e3a8a' }}>
                            Desglose de Gastos y Comprobantes ({r.id})
                          </h4>

                          <table style={{ marginTop: 0 }}>
                            <thead>
                              <tr>
                                <th>Cuenta</th>
                                <th>Proyecto / Class</th>
                                <th>Respaldo</th>
                                <th># Comprobante</th>
                                <th>Fecha</th>
                                <th>Descripción</th>
                                <th>Monto</th>
                                <th>Comprobante</th>
                              </tr>
                            </thead>
                            <tbody>
                              {r.detalles &&
                                r.detalles.map((d, idx) => (
                                  <tr key={idx}>
                                    <td>{d.cuenta}</td>
                                    <td>{d.classCode}</td>
                                    <td>{d.tipoRespaldar}</td>
                                    <td><strong>{d.numComprobante}</strong></td>
                                    <td>{d.fechaGasto}</td>
                                    <td>{d.descripcion}</td>
                                    <td><strong>{Number(d.monto).toFixed(2)}</strong></td>
                                    <td>
                                      {d.archivoPreview ? (
                                        <a
                                          href={d.archivoPreview}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{
                                            backgroundColor: '#4f46e5',
                                            color: '#ffffff',
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            textDecoration: 'none',
                                            fontSize: '11px',
                                            fontWeight: 'bold',
                                          }}
                                        >
                                          Ver Archivo
                                        </a>
                                      ) : (
                                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                                          Sin archivo
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}