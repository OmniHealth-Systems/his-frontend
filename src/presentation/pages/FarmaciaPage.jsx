import React, { useState, useEffect } from 'react';
import { Pill, Plus, RefreshCw, PackagePlus, AlertTriangle, X } from 'lucide-react';
import {
  getMedicamentos,
  createMedicamento,
  registrarMovimientoStock,
} from '@/infrastructure/Services/farmacia.service';
import { emitNotification } from '@/presentation/shared/context/NotificationContext';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';

export default function FarmaciaPage() {
  const [medicamentos, setMedicamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);

  const [newMedForm, setNewMedForm] = useState({
    codigo: '',
    nombre: '',
    principioActivo: '',
    presentacion: 'Tabletas 500mg',
    stockActual: 100,
    stockMinimo: 20,
    precioUnitario: 12.5,
    lote: 'LT-2026',
    fechaVencimiento: '2027-12-31',
  });

  const [stockForm, setStockForm] = useState({
    cantidad: 10,
    tipo: 'ENTRADA_COMPRA',
    motivo: 'Abastecimiento periódico de inventario',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getMedicamentos();
      setMedicamentos(data || []);
    } catch (err) {
      console.error('Error fetching farmacia:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!showAddModal && !showStockModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowAddModal(false);
        setShowStockModal(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showAddModal, showStockModal]);

  const handleCreateMed = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createMedicamento({
        ...newMedForm,
        stockActual: Number(newMedForm.stockActual),
        stockMinimo: Number(newMedForm.stockMinimo),
        precioUnitario: Number(newMedForm.precioUnitario),
      });
      emitNotification('Medicamento creado y registrado en inventario.', 'success');
      setShowAddModal(false);
      loadData();
    } catch {
      // Error handled by apiClient interceptor
    } finally {
      setSaving(false);
    }
  };

  const handleStockMovement = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await registrarMovimientoStock({
        medicamentoId: selectedMed.id,
        cantidad: Number(stockForm.cantidad),
        tipo: stockForm.tipo,
        motivo: stockForm.motivo,
      });
      emitNotification(`Movimiento de stock registrado para ${selectedMed.nombre}.`, 'success');
      setShowStockModal(false);
      loadData();
    } catch {
      // Error handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const openStockModal = (med) => {
    setSelectedMed(med);
    setStockForm({
      cantidad: 10,
      tipo: 'ENTRADA_COMPRA',
      motivo: 'Abastecimiento de stock',
    });
    setShowStockModal(true);
  };

  const bajoStockCount = medicamentos.filter((m) => m.stockActual <= m.stockMinimo).length;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Pill}
        title="Farmacia e Inventario"
        subtitle="Control de stock, trazabilidad de lotes y movimientos de medicamentos."
        badge={
          !loading && bajoStockCount > 0 ? (
            <StatusBadge variant="danger">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              {bajoStockCount} bajo stock
            </StatusBadge>
          ) : !loading ? (
            <StatusBadge variant="info">
              {medicamentos.length} {medicamentos.length === 1 ? 'producto' : 'productos'}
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
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Nuevo medicamento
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
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="his-skeleton h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : medicamentos.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No hay medicamentos registrados"
          description="Agrega el primer producto al inventario de farmacia para controlar lotes, precios y stock mínimo."
          action={
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Registrar medicamento
            </button>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Medicamento</th>
                  <th className="px-4 py-3">Presentación</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Precio Unit.</th>
                  <th className="px-4 py-3">Lote / Vence</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {medicamentos.map((m) => {
                  const bajoStock = m.stockActual <= m.stockMinimo;
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {m.codigo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{m.nombre}</div>
                        {m.principioActivo && (
                          <div className="text-xs text-slate-500">{m.principioActivo}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {m.presentacion || 'N/A'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge variant={bajoStock ? 'danger' : 'success'}>
                          {bajoStock && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
                          {m.stockActual} unid.
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        S/ {Number(m.precioUnitario).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {m.lote || 'LT-GEN'} · {m.fechaVencimiento || '2027'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openStockModal(m)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors"
                        >
                          <PackagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                          Ajustar stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="med-add-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-xl p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <h2 id="med-add-title" className="text-lg font-bold text-slate-900">
                Registrar nuevo medicamento
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateMed} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="med-codigo" className="block text-xs font-semibold text-slate-700 mb-1">
                    Código *
                  </label>
                  <input
                    id="med-codigo"
                    type="text"
                    required
                    value={newMedForm.codigo}
                    onChange={(e) => setNewMedForm({ ...newMedForm, codigo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="MED-001"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="med-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre comercial *
                  </label>
                  <input
                    id="med-nombre"
                    type="text"
                    required
                    value={newMedForm.nombre}
                    onChange={(e) => setNewMedForm({ ...newMedForm, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Amoxicilina 500mg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="med-principio" className="block text-xs font-semibold text-slate-700 mb-1">
                    Principio activo
                  </label>
                  <input
                    id="med-principio"
                    type="text"
                    value={newMedForm.principioActivo}
                    onChange={(e) =>
                      setNewMedForm({ ...newMedForm, principioActivo: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Amoxicilina Trihidrato"
                  />
                </div>
                <div>
                  <label htmlFor="med-presentacion" className="block text-xs font-semibold text-slate-700 mb-1">
                    Presentación
                  </label>
                  <input
                    id="med-presentacion"
                    type="text"
                    value={newMedForm.presentacion}
                    onChange={(e) => setNewMedForm({ ...newMedForm, presentacion: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Caja x 30 tabletas"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="med-stock" className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock inicial
                  </label>
                  <input
                    id="med-stock"
                    type="number"
                    min="0"
                    value={newMedForm.stockActual}
                    onChange={(e) => setNewMedForm({ ...newMedForm, stockActual: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="med-min" className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock mínimo
                  </label>
                  <input
                    id="med-min"
                    type="number"
                    min="0"
                    value={newMedForm.stockMinimo}
                    onChange={(e) => setNewMedForm({ ...newMedForm, stockMinimo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="med-precio" className="block text-xs font-semibold text-slate-700 mb-1">
                    Precio unit. (S/)
                  </label>
                  <input
                    id="med-precio"
                    type="number"
                    step="0.10"
                    min="0"
                    value={newMedForm.precioUnitario}
                    onChange={(e) =>
                      setNewMedForm({ ...newMedForm, precioUnitario: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {saving ? 'Guardando...' : 'Guardar medicamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStockModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stock-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowStockModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 id="stock-modal-title" className="text-lg font-bold text-slate-900">
                  Movimiento de inventario
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedMed?.nombre} — stock actual: {selectedMed?.stockActual}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowStockModal(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleStockMovement} className="space-y-4">
              <div>
                <label htmlFor="stock-tipo" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tipo de movimiento
                </label>
                <select
                  id="stock-tipo"
                  value={stockForm.tipo}
                  onChange={(e) => setStockForm({ ...stockForm, tipo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="ENTRADA_COMPRA">Entrada por compra / proveedor</option>
                  <option value="SALIDA_MANUAL">Salida manual / merma</option>
                  <option value="AJUSTE_INVENTARIO">Ajuste de auditoría física</option>
                </select>
              </div>

              <div>
                <label htmlFor="stock-cant" className="block text-xs font-semibold text-slate-700 mb-1">
                  Cantidad *
                </label>
                <input
                  id="stock-cant"
                  type="number"
                  min="1"
                  required
                  value={stockForm.cantidad}
                  onChange={(e) => setStockForm({ ...stockForm, cantidad: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="stock-motivo" className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo
                </label>
                <input
                  id="stock-motivo"
                  type="text"
                  value={stockForm.motivo}
                  onChange={(e) => setStockForm({ ...stockForm, motivo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Lote nuevo de laboratorio..."
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {saving ? 'Aplicando...' : 'Aplicar movimiento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
