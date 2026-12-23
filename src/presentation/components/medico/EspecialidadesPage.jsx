import React, { useState, useEffect, useMemo } from 'react';
import { Award, Plus, Search, Trash2, X } from 'lucide-react';
import {
  getEspecialidades,
  createEspecialidad,
  deleteEspecialidad,
} from '@/infrastructure/Services/usuarios.service';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';
import Alert from '@/presentation/common/Alert';
import ConfirmDialog from '@/presentation/common/ConfirmDialog';

const EspecialidadesPage = () => {
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getEspecialidades();
        setEspecialidades(data || []);
        setError(null);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las especialidades.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredEspecialidades = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return especialidades;
    return especialidades.filter(
      (esp) =>
        esp.nombre?.toLowerCase().includes(term) ||
        esp.descripcion?.toLowerCase().includes(term),
    );
  }, [searchTerm, especialidades]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      setError('El nombre de la especialidad es requerido.');
      return;
    }

    setSaving(true);
    try {
      const newEspecialidad = await createEspecialidad(formData);
      setEspecialidades((prev) => [...prev, newEspecialidad]);
      setFormData({ nombre: '', descripcion: '' });
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(err.message || 'No se pudo registrar la especialidad.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteEspecialidad(pendingDelete.id);
      setEspecialidades((prev) => prev.filter((esp) => esp.id !== pendingDelete.id));
      setError(null);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la especialidad.');
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Award}
        title="Especialidades Médicas"
        subtitle="Catálogo institucional de especialidades clínicas disponibles."
        badge={
          !loading ? (
            <StatusBadge variant="info">
              {filteredEspecialidades.length}{' '}
              {filteredEspecialidades.length === 1 ? 'especialidad' : 'especialidades'}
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
                Agregar especialidad
              </>
            )}
          </button>
        }
      />

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar especialidades"
            placeholder="Buscar especialidades..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
          />
        </div>
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            Limpiar
          </button>
        )}
      </div>

      {showForm && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Agregar nueva especialidad
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="esp-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre de la especialidad *
              </label>
              <input
                id="esp-nombre"
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData((prev) => ({ ...prev, nombre: e.target.value }))}
                placeholder="Ej. Cardiología"
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="esp-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                Descripción
              </label>
              <textarea
                id="esp-desc"
                name="descripcion"
                rows={2}
                value={formData.descripcion}
                onChange={(e) => setFormData((prev) => ({ ...prev, descripcion: e.target.value }))}
                placeholder="Descripción de la especialidad..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold"
              >
                {saving ? 'Guardando...' : 'Guardar especialidad'}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <div
          role="status"
          aria-busy="true"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="his-skeleton h-32 rounded-2xl" />
          ))}
        </div>
      ) : filteredEspecialidades.length === 0 ? (
        <EmptyState
          icon={Award}
          title={
            searchTerm
              ? `No se encontraron especialidades para "${searchTerm}"`
              : 'No hay especialidades médicas registradas'
          }
          description="Agrega especialidades para poder asignarlas al directorio médico y agenda de citas."
          action={
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Agregar especialidad
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEspecialidades.map((especialidad) => (
            <article
              key={especialidad.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-sky-200 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{especialidad.nombre}</h3>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(especialidad)}
                    aria-label={`Eliminar especialidad ${especialidad.nombre}`}
                    title="Eliminar especialidad"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {especialidad.descripcion || 'Sin descripción disponible.'}
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-100">
                <span className="font-mono">ID: {especialidad.id}</span>
                {especialidad.createdAt && (
                  <span>{new Date(especialidad.createdAt).toLocaleDateString()}</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Confirmar eliminación"
        message={
          pendingDelete
            ? `¿Estás seguro de eliminar la especialidad "${pendingDelete.nombre}"?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default EspecialidadesPage;
