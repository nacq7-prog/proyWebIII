import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const LOGO_SRC = '/logo-sgc.png';

function cargarImagenDataUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 200;
        canvas.height = img.naturalHeight || 200;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function Reportes({
  userName = 'Nashca Cornejo',
  userRole = 'Finanzas / Contabilidad',
}) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [reembolsos, setReembolsos] = useState([]);
  const [logoDataUrl, setLogoDataUrl] = useState(null);
  const [mostrarVistaPrevia, setMostrarVistaPrevia] = useState(true);
  const [seccionVisible, setSeccionVisible] = useState('todo'); // 'todo' | 'solicitudes' | 'reembolsos'
  const [descargando, setDescargando] = useState(false);

  const chartRef = useRef(null);
  const API_BASE = import.meta.env.VITE_API_URL || 'https://proywebiii.onrender.com';

  useEffect(() => {
    const cargar = async () => {
      try {
        const [resSol, resReemb] = await Promise.allSettled([
          axios.get(`${API_BASE}/api/solicitudes`),
          axios.get(`${API_BASE}/api/reembolsos`),
        ]);

        if (resSol.status === 'fulfilled' && Array.isArray(resSol.value.data)) {
          setSolicitudes(resSol.value.data);
        }
        if (resReemb.status === 'fulfilled' && Array.isArray(resReemb.value.data)) {
          setReembolsos(resReemb.value.data);
        }
      } catch (err) {
        console.error('Error cargando datos del reporte:', err);
      }
    };

    cargar();
    cargarImagenDataUrl(LOGO_SRC).then((dataUrl) => {
      if (dataUrl) setLogoDataUrl(dataUrl);
    });
  }, []);

  const estados = ['Pendiente', 'Observado', 'Aprobado', 'Anulado'];
  const totalesPorEstado = estados.map((estado) =>
    solicitudes
      .filter((item) => item.estado === estado)
      .reduce((acc, item) => acc + Number(item.monto || item.total || 0), 0)
  );

  const dataGrafico = {
    labels: estados,
    datasets: [
      {
        label: 'Monto total por estado (Bs)',
        data: totalesPorEstado,
        backgroundColor: ['#1e3a8a', '#3b82f6', '#10b981', '#ef4444'],
        borderRadius: 6,
      },
    ],
  };

  const opcionesGrafico = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Resumen Estadístico de Solicitudes por Estado',
        color: '#1e3a8a',
        font: { size: 14, weight: 'bold' },
      },
    },
  };

  const totalSolicitudes = solicitudes.length;
  const montoSolicitudes = solicitudes.reduce(
    (acc, s) => acc + Number(s.monto ?? s.total ?? 0),
    0
  );
  const totalReembolsos = reembolsos.length;
  const montoReembolsos = reembolsos.reduce(
    (acc, r) => acc + Number(r.total ?? r.monto ?? 0),
    0
  );
  const montoGeneral = montoSolicitudes + montoReembolsos;

  const fechaTexto = new Date().toLocaleDateString('es-BO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const aplicarMarcaDeAguaPDF = (doc) => {
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: 0.08 }));

    if (logoDataUrl) {
      const size = 95;
      doc.addImage(
        logoDataUrl,
        'PNG',
        (pageW - size) / 2,
        (pageH - size) / 2,
        size,
        size
      );
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(44);
      doc.setTextColor(30, 58, 138);
      doc.text('SGC - ONG', pageW / 2, pageH / 2, {
        align: 'center',
        angle: 25,
      });
    }

    doc.restoreGraphicsState();
  };

  const generarPDF = async () => {
    setDescargando(true);
    try {
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const marginX = 14;
      const contentW = pageW - marginX * 2;

      const dibujarEncabezado = () => {
        aplicarMarcaDeAguaPDF(doc);

        doc.setFillColor(30, 58, 138);
        doc.rect(0, 0, pageW, 28, 'F');
        doc.setFillColor(147, 197, 253);
        doc.rect(0, 28, pageW, 2, 'F');

        if (logoDataUrl) {
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(marginX, 5, 18, 18, 3, 3, 'F');
          doc.addImage(logoDataUrl, 'PNG', marginX + 1.5, 6.5, 15, 15);
        }

        const tituloX = logoDataUrl ? marginX + 22 : marginX;
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('REPORTE GENERAL - SGC ONG', tituloX, 13);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(`Usuario: ${userName}  |  Rol: ${userRole}`, tituloX, 20);
        doc.text(`Fecha: ${fechaTexto}`, pageW - marginX, 20, { align: 'right' });
      };

      dibujarEncabezado();
      let y = 38;

      const asegurarEspacio = (necesario = 12) => {
        if (y + necesario > pageH - 16) {
          doc.addPage();
          dibujarEncabezado();
          y = 38;
        }
      };

      if (seccionVisible === 'todo') {
        doc.setFillColor(239, 246, 255); 
        doc.setDrawColor(191, 219, 254);
        doc.roundedRect(marginX, y, contentW, 22, 3, 3, 'FD');

        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('RESUMEN DEL DASHBOARD', marginX + 4, y + 6);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(
          `Solicitudes: ${totalSolicitudes} (Bs ${montoSolicitudes.toFixed(2)})   •   Reembolsos: ${totalReembolsos} (Bs ${montoReembolsos.toFixed(2)})   •   Total General: Bs ${montoGeneral.toFixed(2)}`,
          marginX + 4,
          y + 14
        );
        y += 28;
      }

      if (seccionVisible === 'todo' || seccionVisible === 'solicitudes') {
        asegurarEspacio(18);
        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(`Solicitudes (${solicitudes.length})`, marginX, y);
        y += 5;

        doc.setFillColor(30, 58, 138);
        doc.rect(marginX, y, contentW, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8.5);
        doc.text('Código', marginX + 2, y + 4.8);
        doc.text('Motivo / Concepto', marginX + 32, y + 4.8);
        doc.text('Monto', marginX + 128, y + 4.8);
        doc.text('Estado', marginX + 154, y + 4.8);
        y += 9;

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');

        if (solicitudes.length === 0) {
          doc.text('Sin solicitudes registradas.', marginX + 2, y);
          y += 8;
        } else {
          solicitudes.forEach((item, idx) => {
            asegurarEspacio(8);
            const codigo = String(item.codigo || item.id || idx + 1).slice(0, 14);
            const motivo = String(item.motivo || item.concepto || item.descripcion || '—').slice(0, 52);
            const monto = `Bs ${Number(item.monto ?? item.total ?? 0).toFixed(2)}`;
            const estado = String(item.estado || 'Pendiente').slice(0, 18);

            doc.text(codigo, marginX + 2, y);
            doc.text(motivo, marginX + 32, y);
            doc.text(monto, marginX + 128, y);
            doc.text(estado, marginX + 154, y);
            y += 6.5;
          });
        }
        y += 5;
      }

      if (seccionVisible === 'todo' || seccionVisible === 'reembolsos') {
        asegurarEspacio(18);
        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(`Reembolsos (${reembolsos.length})`, marginX, y);
        y += 5;

        doc.setFillColor(30, 58, 138);
        doc.rect(marginX, y, contentW, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8.5);
        doc.text('Código', marginX + 2, y + 4.8);
        doc.text('Observación', marginX + 32, y + 4.8);
        doc.text('Total', marginX + 128, y + 4.8);
        doc.text('Estado', marginX + 154, y + 4.8);
        y += 9;

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');

        if (reembolsos.length === 0) {
          doc.text('Sin reembolsos registrados.', marginX + 2, y);
          y += 8;
        } else {
          reembolsos.forEach((item, idx) => {
            asegurarEspacio(8);
            const codigo = String(item.codigo || item.id || idx + 1).slice(0, 14);
            const obs = String(item.observacion || item.descripcion || 'Rendición de gastos').slice(0, 52);
            const total = `Bs ${Number(item.total ?? item.monto ?? 0).toFixed(2)}`;
            const estado = String(item.estado || 'Pendiente Finanzas').slice(0, 18);

            doc.text(codigo, marginX + 2, y);
            doc.text(obs, marginX + 32, y);
            doc.text(total, marginX + 128, y);
            doc.text(estado, marginX + 154, y);
            y += 6.5;
          });
        }
        y += 6;
      }

      if (seccionVisible === 'todo' && chartRef.current) {
        const chartBase64 = chartRef.current.toBase64Image();
        if (chartBase64) {
          asegurarEspacio(72);
          doc.setTextColor(30, 58, 138);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Gráfico Estadístico', marginX, y);
          y += 4;
          doc.addImage(chartBase64, 'PNG', marginX, y, contentW, 65);
        }
      }

      doc.save('reporte-sgc-ong.pdf');
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#1e3a8a' }}>
            Reportes y Gráfico Estadístico
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            Revisa la vista previa del reporte y descárgalo en PDF.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <select
            value={seccionVisible}
            onChange={(e) => setSeccionVisible(e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: '13px',
            }}
          >
            <option value="todo">Todo (Dashboard + Solicitudes + Reembolsos)</option>
            <option value="solicitudes">Solo Solicitudes</option>
            <option value="reembolsos">Solo Reembolsos</option>
          </select>

          <button
            type="button"
            onClick={() => setMostrarVistaPrevia((prev) => !prev)}
            style={{
              backgroundColor: '#eff6ff',
              color: '#1e3a8a',
              border: '1px solid #93c5fd',
              padding: '8px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '13px',
            }}
          >
            {mostrarVistaPrevia ? 'Ocultar Vista Previa' : 'Mostrar Vista Previa'}
          </button>

          <button
            type="button"
            onClick={generarPDF}
            disabled={descargando}
            className="btn-primary"
          >
            {descargando ? 'Generando PDF...' : 'Descargar PDF'}
          </button>
        </div>
      </div>

      {mostrarVistaPrevia && (
        <div
          style={{
            position: 'relative',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            overflow: 'hidden',
            boxShadow: '0 6px 18px rgba(30, 58, 138, 0.08)',
            marginBottom: '22px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Marca de agua SGC"
                style={{
                  width: '320px',
                  maxWidth: '60%',
                  opacity: 0.08,
                  filter: 'grayscale(100%)',
                }}
              />
            ) : (
              <div
                style={{
                  fontSize: '68px',
                  fontWeight: 900,
                  letterSpacing: '6px',
                  color: '#1e3a8a',
                  opacity: 0.07,
                  transform: 'rotate(-20deg)',
                }}
              >
                SGC - ONG
              </div>
            )}
          </div>

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              backgroundColor: '#1e3a8a',
              borderBottom: '4px solid #93c5fd',
              color: '#ffffff',
              padding: '18px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {logoDataUrl && (
                <img
                  src={logoDataUrl}
                  alt="Logo SGC"
                  style={{
                    width: '48px',
                    height: '48px',
                    objectFit: 'contain',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    padding: '4px',
                  }}
                />
              )}
              <div>
                <div style={{ fontSize: '11px', letterSpacing: '0.8px', opacity: 0.9 }}>
                  SGC - ONG
                </div>
                <h3 style={{ margin: '2px 0 0', fontSize: '20px', fontWeight: 800 }}>
                  Reporte de Gestión y Estados
                </h3>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                lineHeight: 1.5,
              }}
            >
              <div><strong>Nombre:</strong> {userName}</div>
              <div><strong>Rol:</strong> {userRole}</div>
              <div><strong>Fecha:</strong> {fechaTexto}</div>
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 1, padding: '22px 24px' }}>
            {seccionVisible === 'todo' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '12px',
                  marginBottom: '22px',
                }}
              >
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#1e40af' }}>
                    TOTAL CONSOLIDADO
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#1e3a8a', marginTop: '4px' }}>
                    Bs {montoGeneral.toFixed(2)}
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#475569' }}>
                    SOLICITUDES ({totalSolicitudes})
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                    Bs {montoSolicitudes.toFixed(2)}
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#475569' }}>
                    REEMBOLSOS ({totalReembolsos})
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                    Bs {montoReembolsos.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {(seccionVisible === 'todo' || seccionVisible === 'solicitudes') && (
              <div style={{ marginBottom: '22px' }}>
                <h4 style={{ margin: '0 0 8px', color: '#1e3a8a' }}>
                  Solicitudes ({solicitudes.length})
                </h4>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#1e3a8a', color: '#ffffff', textAlign: 'left' }}>
                        <th style={{ padding: '8px 10px' }}>Código</th>
                        <th style={{ padding: '8px 10px' }}>Motivo</th>
                        <th style={{ padding: '8px 10px' }}>Monto</th>
                        <th style={{ padding: '8px 10px' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {solicitudes.length === 0 ? (
                        <tr>
                          <td colSpan="4" style={{ padding: '12px', textAlign: 'center', color: '#64748b' }}>
                            No hay solicitudes registradas.
                          </td>
                        </tr>
                      ) : (
                        solicitudes.map((item, idx) => (
                          <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '8px 10px', fontWeight: 'bold' }}>
                              {item.codigo || item.id}
                            </td>
                            <td style={{ padding: '8px 10px' }}>{item.motivo || item.concepto || '—'}</td>
                            <td style={{ padding: '8px 10px', fontWeight: 'bold' }}>
                              Bs {Number(item.monto ?? item.total ?? 0).toFixed(2)}
                            </td>
                            <td style={{ padding: '8px 10px' }}>{item.estado}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(seccionVisible === 'todo' || seccionVisible === 'reembolsos') && (
              <div>
                <h4 style={{ margin: '0 0 8px', color: '#1e3a8a' }}>
                  Reembolsos ({reembolsos.length})
                </h4>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#1e3a8a', color: '#ffffff', textAlign: 'left' }}>
                        <th style={{ padding: '8px 10px' }}>Código</th>
                        <th style={{ padding: '8px 10px' }}>Observación</th>
                        <th style={{ padding: '8px 10px' }}>Total</th>
                        <th style={{ padding: '8px 10px' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reembolsos.length === 0 ? (
                        <tr>
                          <td colSpan="4" style={{ padding: '12px', textAlign: 'center', color: '#64748b' }}>
                            No hay reembolsos registrados.
                          </td>
                        </tr>
                      ) : (
                        reembolsos.map((item, idx) => (
                          <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '8px 10px', fontWeight: 'bold' }}>
                              {item.codigo || item.id}
                            </td>
                            <td style={{ padding: '8px 10px' }}>
                              {item.observacion || item.descripcion || 'Rendición de gastos'}
                            </td>
                            <td style={{ padding: '8px 10px', fontWeight: 'bold' }}>
                              Bs {Number(item.total ?? item.monto ?? 0).toFixed(2)}
                            </td>
                            <td style={{ padding: '8px 10px' }}>{item.estado || 'Pendiente Finanzas'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card-panel" style={{ maxWidth: '760px' }}>
        <Bar ref={chartRef} data={dataGrafico} options={opcionesGrafico} />
      </div>
    </div>
  );
}

export default Reportes;