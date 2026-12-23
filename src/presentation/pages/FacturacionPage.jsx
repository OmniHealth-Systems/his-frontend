import React, { useState, useEffect } from 'react';
import { Receipt, Plus, RefreshCw, CreditCard, CheckCircle2, X } from 'lucide-react';
import {
  getComprobantes,
  emitirComprobante,
  pagarComprobante,
} from '@/infrastructure/Services/facturacion.service';
import { emitNotification } from '@/presentation/shared/context/NotificationContext';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';

export default function FacturacionPage() {
  const [comprobantes, setComprobantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedComp, setSelectedComp] = useState(null);
  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState('TARJETA');

  const [formData, setFormData] = useState({
    pacienteId: 1,
    citaId: '',
    consultaId: '',
    tipoComprobante: 'BOLETA',
    montoTotal: 150.0,
    metodoPago: 'EFECTIVO',
    estado: 'PAGADO',
    descripcion: 'Consulta Médica Especializada y Medicamentos',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getComprobantes();
      setComprobantes(data || []);
    } catch (err) {
      console.error('Error fetching comprobantes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!showModal && !showPayModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowModal(false);
        setShowPayModal(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showModal, showPayModal]);

  const handleCreateComprobante = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await emitirComprobante({
        ...formData,
        pacienteId: Number(formData.pacienteId),
        citaId: formData.citaId ? Number(formData.citaId) : undefined,
        consultaId: formData.consultaId ? Number(formData.consultaId) : undefined,
        montoTotal: Number(formData.montoTotal),
      });
      emitNotification('Comprobante emitido correctamente.', 'success');
      setShowModal(false);
      loadData();
    } catch {
      // Handled by global interceptor
    } finally {
      setSaving(false);
    }
  };

  const handlePagar = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pagarComprobante(selectedComp.id, metodoPagoSeleccionado);
      emitNotification(
        `Pago procesado para comprobante ${selectedComp.numeroComprobante}.`,
        'success',
      );
      setShowPayModal(false);
      loadData();
    } catch {
      // Handled by global interceptor
    } finally {
      setSaving(false);
    }
  };

  const openPayModal = (comp) => {
    setSelectedComp(comp);
    setShowPayModal(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Receipt}
        title="Facturación y Pagos"
        subtitle="Emisión de comprobantes electrónicos y registro de cobros hospitalarios."
        badge={
          !loading ? (
            <StatusBadge variant="info">
              {comprobantes.length} {comprobantes.length === 1 ? 'comprobante' : 'comprobantes'}
            </StatusBadge>
          ) : null
        }
        actions={
          <>
            <button
              type="button"
              disabled={loading}
              onClick={loadData}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-semibold transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Actualizar
            </button>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Emitir comprobante
            </button>
          </>
        }
      />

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
      ) : comprobantes.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No hay comprobantes registrados"
          description="Emite el primer comprobante para registrar boletas o facturas asociadas a consultas y medicamentos."
          action={
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Emitir comprobante
            </button>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Comprobante</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Paciente</th>
                  <th className="px-4 py-3">Monto Total</th>
                  <th className="px-4 py-3">Método</th>
                  <th className="px-4 py-3">Emisión</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {comprobantes.map((c) => (
                  <tr
                    key={c.id || c.numeroComprobante}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {c.numeroComprobante}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge variant={c.tipoComprobante === 'FACTURA' ? 'info' : 'neutral'}>
                        {c.tipoComprobante}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      Paciente #{c.pacienteId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      S/ {Number(c.montoTotal).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {c.metodoPago || 'Por definir'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {c.fechaEmision ? new Date(c.fechaEmision).toLocaleString() : 'Reciente'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge variant={c.estado === 'PAGADO' ? 'success' : 'warning'}>
                        {c.estado}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {c.estado === 'PENDIENTE' ? (
                        <button
                          type="button"
                          onClick={() => openPayModal(c)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                        >
                          <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                          Cobrar
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          Completado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fact-emit-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-xl p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <h2 id="fact-emit-title" className="text-lg font-bold text-slate-900">
                Emitir comprobante contable
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateComprobante} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fact-tipo" className="block text-xs font-semibold text-slate-700 mb-1">
                    Tipo de comprobante
                  </label>
                  <select
                    id="fact-tipo"
                    value={formData.tipoComprobante}
                    onChange={(e) => setFormData({ ...formData, tipoComprobante: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  >
                    <option value="BOLETA">Boleta de Venta Electrónica</option>
                    <option value="FACTURA">Factura Electrónica</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fact-pac" className="block text-xs font-semibold text-slate-700 mb-1">
                    Paciente ID *
                  </label>
                  <input
                    id="fact-pac"
                    type="number"
                    min="1"
                    required
                    value={formData.pacienteId}
                    onChange={(e) => setFormData({ ...formData, pacienteId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fact-monto" className="block text-xs font-semibold text-slate-700 mb-1">
                    Monto total (S/) *
                  </label>
                  <input
                    id="fact-monto"
                    type="number"
                    step="0.10"
                    min="0"
                    required
                    value={formData.montoTotal}
                    onChange={(e) => setFormData({ ...formData, montoTotal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="fact-metodo" className="block text-xs font-semibold text-slate-700 mb-1">
                    Método de pago
                  </label>
                  <select
                    id="fact-metodo"
                    value={formData.metodoPago}
                    onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TARJETA">Tarjeta Débito/Crédito</option>
                    <option value="YAPE">Yape / Plin</option>
                    <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="fact-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Concepto / descripción
                </label>
                <input
                  id="fact-desc"
                  type="text"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {saving ? 'Emitiendo...' : 'Emitir comprobante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fact-pay-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPayModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 id="fact-pay-title" className="text-lg font-bold text-slate-900">
                  Procesar cobro
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedComp?.numeroComprobante} — S/{' '}
                  {Number(selectedComp?.montoTotal || 0).toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handlePagar} className="space-y-4">
              <div>
                <label htmlFor="pay-metodo" className="block text-xs font-semibold text-slate-700 mb-1">
                  Método de cobro
                </label>
                <select
                  id="pay-metodo"
                  value={metodoPagoSeleccionado}
                  onChange={(e) => setMetodoPagoSeleccionado(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="TARJETA">Tarjeta Débito / Crédito</option>
                  <option value="YAPE">Yape / Plin</option>
                  <option value="EFECTIVO">Efectivo en caja</option>
                  <option value="TRANSFERENCIA">Transferencia bancaria</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {saving ? 'Procesando...' : 'Confirmar pago'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
