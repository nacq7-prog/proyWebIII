import React from 'react';

export default function Dashboard({
  userRole,
  userName = '',
  solicitudes = [],
  reembolsos = [],
  cuentasGlobales = [],
}) {
  const isFinanzas = userRole === 'Finanzas';

  const reembolsosValidos = reembolsos.filter((r) => r.estado !== 'Anulado');
  const reembolsosRelevantes = isFinanzas
    ? reembolsosValidos
    : reembolsosValidos.filter((r) => !userName || r.solicitante === userName);
  const mapaCuentas = {};

  cuentasGlobales
    .filter((c) => c.activa)
    .forEach((c) => {
      mapaCuentas[c.nombre] = 0;
    });

  reembolsosRelevantes.forEach((r) => {
    if (Array.isArray(r.detalles) && r.detalles.length > 0) {
      r.detalles.forEach((item) => {
        const cuentaNombre = item.cuenta || 'Sin cuenta asignada';
        const montoItem = Number(item.monto || 0);
        mapaCuentas[cuentaNombre] = (mapaCuentas[cuentaNombre] || 0) + montoItem;
      });
    } else if (Number(r.total || 0) > 0) {
      const cuentaNombre = r.cuenta || 'Reembolso General';
      mapaCuentas[cuentaNombre] = (mapaCuentas[cuentaNombre] || 0) + Number(r.total || 0);
    }
  });

  const gastosPorCuenta = Object.entries(mapaCuentas).map(([cuenta, monto]) => ({
    cuenta,
    monto,
  }));

  const maxMonto = Math.max(...gastosPorCuenta.map((g) => g.monto), 1);

  const totalReembolsos = reembolsosRelevantes.reduce(
    (acc, r) => acc + Number(r.total || 0),
    0
  );

  const totalSolicitudes = solicitudes
    .filter((s) => s.estado !== 'Anulado')
    .reduce((acc, s) => acc + Number(s.monto || 0), 0);

  const pendientes =
    solicitudes.filter((s) => s.estado !== 'Aprobado' && s.estado !== 'Anulado').length +
    reembolsosRelevantes.filter((r) => r.estado !== 'Aprobado').length;

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      <h2 style={{ color: '#1e3a8a', marginBottom: '6px' }}>
        {isFinanzas
          ? 'Dashboard Financiero General'
          : 'Mi Dashboard de Rendiciones y Gastos'}
      </h2>
      <p style={{ color: '#64748b', marginTop: 0, marginBottom: '20px' }}>
        {isFinanzas
          ? 'Visión consolidada actualizada según reembolsos, cuentas contables y solicitudes.'
          : 'Resumen personal actualizado según tus reembolsos, cuentas usadas y montos registrados.'}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
          marginBottom: '24px',
        }}
      >
        <div className="card-panel">
          <span style={cardTitleStyle}>
            {isFinanzas ? 'Total en Reembolsos' : 'Mis Reembolsos'}
          </span>
          <h3 style={{ ...cardValueStyle, color: '#1e3a8a' }}>
            {totalReembolsos.toFixed(2)}
          </h3>
          <small style={{ color: '#64748b' }}>
            Avances activos: Bs {totalSolicitudes.toFixed(2)} BOB
          </small>
        </div>

        <div className="card-panel">
          <span style={cardTitleStyle}>
            {isFinanzas ? 'Pendiente por Revisar / Aprobar' : 'Pendientes de Aprobación'}
          </span>
          <h3 style={{ ...cardValueStyle, color: '#f59e0b' }}>
            {pendientes} {pendientes === 1 ? 'Registro' : 'Registros'}
          </h3>
          <small style={{ color: '#64748b' }}>
            Reembolsos válidos: {reembolsosRelevantes.length}
          </small>
        </div>
      </div>

      <div className="card-panel">
        <h3 style={{ marginTop: 0 }}>
          {isFinanzas
            ? 'Ejecución por Cuenta Contable (Reembolsos)'
            : 'Mis Gastos por Cuenta Contable (Reembolsos)'}
        </h3>

        {gastosPorCuenta.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            Aún no hay montos registrados en reembolsos ni cuentas activas.
          </p>
        ) : (
          <div style={{ marginTop: '15px' }}>
            {gastosPorCuenta.map((item, index) => (
              <div key={index} style={{ marginBottom: '12px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontWeight: 'bold' }}>{item.cuenta}</span>
                  <span>{item.monto.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    backgroundColor: '#f1f5f9',
                    height: '12px',
                    borderRadius: '6px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${(item.monto / maxMonto) * 100}%`,
                      backgroundColor: '#4f46e5',
                      height: '100%',
                      borderRadius: '6px',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const cardTitleStyle = {
  fontSize: '12px',
  color: '#64748b',
  textTransform: 'uppercase',
  fontWeight: 'bold',
};

const cardValueStyle = {
  margin: '8px 0 4px 0',
  fontSize: '20px',
};