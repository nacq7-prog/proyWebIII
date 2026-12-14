import React from 'react';
import Logo from './Logo';

export default function Menu({ page, setPage, usuario, onLogout }) {
  const rol = usuario?.rol || 'Solicitante';
  const esAprobador = rol === 'Aprobador' || rol === 'Finanzas';
  const esFinanzas = rol === 'Finanzas';

  return (
    <nav
      style={{
        backgroundColor: '#0f172a',
        color: '#ffffff',
        padding: '12px 20px',
        borderRadius: '10px',
        marginBottom: '20px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.12)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Logo size={38} />
          <div>
            <div style={{ fontWeight: '800', fontSize: '15px' }}>SGC - ONG (IJM)</div>
            <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
              {usuario?.nombre} ·{' '}
              <span
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  fontSize: '11px',
                }}
              >
                Rol: {rol}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setPage('dashboard')}
            style={estiloBoton(page === 'dashboard')}
          >
            {esFinanzas ? 'Dashboard Global' : 'Mi Dashboard'}
          </button>

          <button
            type="button"
            onClick={() => setPage('solicitudes')}
            style={estiloBoton(page === 'solicitudes')}
          >
            Solicitudes
          </button>

          <button
            type="button"
            onClick={() => setPage('reembolsos')}
            style={estiloBoton(page === 'reembolsos')}
          >
            Reembolsos
          </button>

          {esAprobador && (
            <button
              type="button"
              onClick={() => setPage('revision')}
              style={estiloBoton(page === 'revision', '#2563eb')}
            >
              Bandeja de Revisión
            </button>
          )}

          {esFinanzas && (
            <>
              <button
                type="button"
                onClick={() => setPage('catalogos')}
                style={estiloBoton(page === 'catalogos')}
              >
                Catálogos
              </button>
              <button
                type="button"
                onClick={() => setPage('reportes')}
                style={estiloBoton(page === 'reportes')}
              >
                Reportes y PDF
              </button>
              <button
                type="button"
                onClick={() => setPage('bitacora')}
                style={estiloBoton(page === 'bitacora')}
              >
                Bitácora
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onLogout}
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              padding: '7px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12.5px',
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
}

const estiloBoton = (activo, colorActivo = '#4f46e5') => ({
  backgroundColor: activo ? colorActivo : 'rgba(255, 255, 255, 0.08)',
  color: '#ffffff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '7px 12px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '12.5px',
});