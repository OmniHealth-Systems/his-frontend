import React, { useState } from 'react';
import { UserCheck, Plus, X, Mail, Phone, Search } from 'lucide-react';
import { useMedicos } from '@/presentation/hooks/useMedicos';
import Alert from '@/presentation/common/Alert';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';

const INITIAL_FORM = {
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  cmp: '',
  especialidadId: '',
};

const MedicosPage = () => {
  const {
    medicos,
    especialidades,
    loading,
    error,
    addMedico,
    showForm,
    setShowForm,
    filters,
    handleFilterChange,
    setError,
  } = useMedicos();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const success = await addMedico(formData);
      if (success) {
        setSuccessMessage('Médico registrado exitosamente.');
        setFormData(INITIAL_FORM);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserCheck}
        title="Directorio Médico"
        subtitle="Registro de profesionales, número CMP y asignación de especialidades."
        badge={
          !loading ? (
            <StatusBadge variant="info">
              {medicos.length} {medicos.length === 1 ? 'médico' : 'médicos'}
            </StatusBadge>
          ) : null
        }
        actions={
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              showForm
                ? 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                : 'bg-sky-700 hover:bg-sky-800 text-white'
            }`}
          >
            {showForm ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                Cancelar
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Agregar médico
              </>
            )}
          </button>
        }
      />

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      {successMessage && (
        <Alert type="success" message={successMessage} onClose={() => setSuccessMessage('')} />
      )}

      {/* Filtros */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="med-filter-cmp" className="block text-xs font-semibold text-slate-700 mb-1">
            CMP
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="med-filter-cmp"
              type="text"
              name="cmp"
              placeholder="Buscar por CMP"
              value={filters.cmp}
              onChange={handleFilterChange}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="med-filter-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
            Nombre
          </label>
          <input
            id="med-filter-nombre"
            type="text"
            name="nombre"
            placeholder="Buscar por nombre o apellido"
            value={filters.nombre}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="med-filter-esp" className="block text-xs font-semibold text-slate-700 mb-1">
            Especialidad
          </label>
          <select
            id="med-filter-esp"
            name="especialidadId"
            value={filters.especialidadId}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
          >
            <option value="">Todas las especialidades</option>
            {especialidades.map((esp) => (
              <option key={esp.id} value={esp.id}>
                {esp.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Formulario de alta */}
      {showForm && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Registrar nuevo médico</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Los campos marcados con * son obligatorios.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="med-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre *
                </label>
                <input
                  id="med-nombre"
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="med-apellido" className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido *
                </label>
                <input
                  id="med-apellido"
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="med-cmp" className="block text-xs font-semibold text-slate-700 mb-1">
                  CMP *
                </label>
                <input
                  id="med-cmp"
                  type="text"
                  name="cmp"
                  value={formData.cmp}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="med-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email *
                </label>
                <input
                  id="med-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="med-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono
                </label>
                <input
                  id="med-tel"
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="med-esp" className="block text-xs font-semibold text-slate-700 mb-1">
                  Especialidad *
                </label>
                <select
                  id="med-esp"
                  name="especialidadId"
                  value={formData.especialidadId}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  <option value="">Seleccionar especialidad</option>
                  {especialidades.map((esp) => (
                    <option key={esp.id} value={esp.id}>
                      {esp.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? 'Registrando...' : 'Registrar médico'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Listado */}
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
      ) : medicos.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No se encontraron médicos"
          description="Ajusta los filtros o registra un nuevo profesional en el directorio médico."
          action={
            !showForm ? (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Agregar médico
              </button>
            ) : null
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">CMP</th>
                  <th className="px-4 py-3">Profesional</th>
                  <th className="px-4 py-3">Especialidad</th>
                  <th className="px-4 py-3">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {medicos.map((medico) => {
                  const espNombre =
                    especialidades.find((e) => e.id === medico.especialidadId)?.nombre || 'Sin asignar';
                  return (
                    <tr key={medico.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {medico.cmp}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                        {medico.nombre} {medico.apellido}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge variant="info">{espNombre}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 space-y-0.5">
                        {medico.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>{medico.email}</span>
                          </div>
                        )}
                        {medico.telefono && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>{medico.telefono}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicosPage;
