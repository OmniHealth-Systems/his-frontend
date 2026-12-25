import React, { useState, useEffect } from 'react';
import { FlaskConical, RefreshCw, FileEdit, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { getOrdenesLaboratorio, registrarResultado } from '@/infrastructure/Services/laboratorio.service';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';
import {
  isOrdenTerminal,
  getOrderBadgeVariant,
  classifyLaboratorioError,
} from './laboratorioLogic';

export default function LaboratorioPage() {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedOrden, setSelectedOrden] = useState(null);
  const [selectedDetalle, setSelectedDetalle] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultadoForm, setResultadoForm] = useState({
    resultado: '',
    valoresReferencia: '',
    observaciones: '',
  });
  const [notification, setNotification] = useState(null);

  const loadOrdenes = async () => {
    try {
      setLoading(true);
      const data = await getOrdenesLaboratorio();
      setOrdenes(data || []);
    } catch (error) {
      console.error('Error fetching laboratory orders:', error);
      setNotification({
        type: 'error',
        message: 'No se pudieron cargar las órdenes de laboratorio.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrdenes();
  }, []);

  useEffect(() => {
    if (!showResultModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShowResultModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showResultModal]);

  const openResultModal = (orden, detalle) => {
    setSelectedOrden(orden);
    setSelectedDetalle(detalle);
    setResultadoForm({
      resultado: detalle.resultado || '',
      valoresReferencia: detalle.valoresReferencia || 'Valores estándar',
      observaciones: detalle.observaciones || '',
    });
    setShowResultModal(true);
  };

  const handleSaveResult = async (e) => {
    e.preventDefault();
    if (saving || isOrdenTerminal(selectedOrden?.estado)) return;
    setSaving(true);
    try {
      await registrarResultado(selectedOrden.id, selectedDetalle.id, resultadoForm);
      setNotification({
        type: 'success',
        message: `Resultado guardado para orden #${selectedOrden.id}.`,
      });
      setShowResultModal(false);
      loadOrdenes();
    } catch (error) {
      const classified = classifyLaboratorioError(error);
      setNotification({
        type: 'error',
        message: classified.message,
      });
      if (classified.shouldCloseModal) setShowResultModal(false);
      if (classified.shouldRefresh) loadOrdenes();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FlaskConical}
        title="Laboratorio Clínico"
        subtitle="Seguimiento de órdenes de análisis y registro de resultados verificados."
        badge={
          !loading ? (
            <StatusBadge variant="info">
              {ordenes.length} {ordenes.length === 1 ? 'orden' : 'órdenes'}
            </StatusBadge>
          ) : null
        }
        actions={
          <button
            type="button"
            disabled={loading}
            onClick={loadOrdenes}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-semibold transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar órdenes
          </button>
        }
      />

      {notification && (
        <div
          role={notification.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start justify-between gap-3 p-4 rounded-xl border text-sm ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Cerrar aviso"
            className="p-0.5 rounded hover:bg-black/5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-busy="true"
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
        >
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="his-skeleton h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : ordenes.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No hay órdenes de laboratorio pendientes"
          description="Cuando un médico solicite exámenes desde una consulta, aparecerán aquí para el registro de resultados."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Paciente / Médico</th>
                  <th className="px-4 py-3">Origen</th>
                  <th className="px-4 py-3">Pruebas</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {ordenes.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      #{o.id}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {new Date(o.fechaOrden).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-medium text-slate-900">Paciente #{o.pacienteId}</div>
                      <div className="text-xs text-slate-500">Dr. #{o.doctorId}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {o.consultaId ? (
                        <StatusBadge variant="info">Consulta #{o.consultaId}</StatusBadge>
                      ) : (
                        <span className="text-xs text-slate-500">Directa</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 max-w-xs">
                      {o.detalles && o.detalles.length > 0 ? (
                        <ul className="space-y-1">
                          {o.detalles.map((d) => (
                            <li key={d.id}>
                              <span className="font-semibold text-slate-900">
                                {d.examen?.nombre || d.observaciones || 'Examen clínico'}
                              </span>
                              <span className="text-slate-500">
                                {d.resultado ? ` — ${d.resultado}` : ' (Pendiente)'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-500">
                          {o.indicacionesMuestra || 'Sin detalles'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge variant={getOrderBadgeVariant(o.estado)}>{o.estado}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isOrdenTerminal(o.estado) ? (
                        <span className="text-xs font-medium text-slate-400">
                          Orden cerrada
                        </span>
                      ) : (
                        o.detalles && o.detalles[0] && (
                          <button
                            type="button"
                            onClick={() => openResultModal(o, o.detalles[0])}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors"
                          >
                            <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
                            Cargar resultado
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showResultModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lab-result-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowResultModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 id="lab-result-title" className="text-lg font-bold text-slate-900">
                  Registrar resultado
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Orden #{selectedOrden?.id} —{' '}
                  {selectedDetalle?.examen?.nombre || selectedDetalle?.observaciones || 'Examen clínico'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResultModal(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveResult} className="space-y-4">
              <div>
                <label htmlFor="lab-resultado" className="block text-xs font-semibold text-slate-700 mb-1">
                  Resultado clínico *
                </label>
                <input
                  id="lab-resultado"
                  type="text"
                  required
                  value={resultadoForm.resultado}
                  onChange={(e) =>
                    setResultadoForm({ ...resultadoForm, resultado: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Ej. 95 mg/dL / Negativo / Normal"
                />
              </div>

              <div>
                <label htmlFor="lab-ref" className="block text-xs font-semibold text-slate-700 mb-1">
                  Valores de referencia
                </label>
                <input
                  id="lab-ref"
                  type="text"
                  value={resultadoForm.valoresReferencia}
                  onChange={(e) =>
                    setResultadoForm({ ...resultadoForm, valoresReferencia: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Ej. 70 - 100 mg/dL"
                />
              </div>

              <div>
                <label htmlFor="lab-obs" className="block text-xs font-semibold text-slate-700 mb-1">
                  Observaciones
                </label>
                <textarea
                  id="lab-obs"
                  rows={2}
                  value={resultadoForm.observaciones}
                  onChange={(e) =>
                    setResultadoForm({ ...resultadoForm, observaciones: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Muestra procesada en condiciones óptimas..."
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowResultModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {saving ? 'Guardando...' : 'Guardar resultado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
