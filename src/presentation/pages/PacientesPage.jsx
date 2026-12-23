import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Search, Trash2, AlertCircle } from 'lucide-react';
import usePacientes from '@/presentation/hooks/usePacientes';
import useConfirmDialog from '@/presentation/hooks/useConfirmDialog.js';
import ConfirmDialog from '@/presentation/common/ConfirmDialog';
import Alert from '@/presentation/common/Alert';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';

const FILTER_LABELS = [
  { key: 'nombre', label: 'Nombres' },
  { key: 'dni', label: 'DNI' },
  { key: 'seguro', label: 'Seguro' },
  { key: 'ubicacion', label: 'Ubicación' },
];

const PacientesPage = () => {
  const navigate = useNavigate();
  const { pacientes, loading, error, alert, setAlert, deletePaciente } = usePacientes();
  const { confirmDialog, openConfirmDialog, closeConfirmDialog } = useConfirmDialog();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({
    nombre: true,
    dni: true,
    seguro: false,
    ubicacion: false,
  });

  const displayedPacientes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return pacientes;

    return pacientes.filter((paciente) => {
      const checks = [];
      if (activeFilters.nombre) {
        checks.push(
          Boolean(
            (paciente.nombre && paciente.nombre.toLowerCase().includes(term)) ||
              (paciente.apellidos && paciente.apellidos.toLowerCase().includes(term)),
          ),
        );
      }
      if (activeFilters.dni) {
        checks.push(Boolean(paciente.dni && paciente.dni.toLowerCase().includes(term)));
      }
      if (activeFilters.seguro) {
        checks.push(
          Boolean(
            paciente.seguroMedico?.nombre &&
              paciente.seguroMedico.nombre.toLowerCase().includes(term),
          ),
        );
      }
      if (activeFilters.ubicacion) {
        checks.push(
          Boolean(
            (paciente.direccion?.ciudad && paciente.direccion.ciudad.toLowerCase().includes(term)) ||
              (paciente.direccion?.provincia &&
                paciente.direccion.provincia.toLowerCase().includes(term)),
          ),
        );
      }
      return checks.some(Boolean);
    });
  }, [pacientes, searchTerm, activeFilters]);

  const toggleFilter = (filterName) => {
    setActiveFilters((prev) => ({
      ...prev,
      [filterName]: !prev[filterName],
    }));
  };

  const handleConfirmDelete = async () => {
    if (!confirmDialog.patientId) return;
    try {
      await deletePaciente(confirmDialog.patientId);
      setAlert({ show: true, type: 'success', message: 'Paciente eliminado correctamente.' });
    } catch {
      setAlert({ show: true, type: 'error', message: 'Error al eliminar el paciente.' });
    } finally {
      closeConfirmDialog();
    }
  };

  return (
    <div className="space-y-6">
      {alert.show && <Alert type={alert.type} message={alert.message} />}

      <PageHeader
        icon={Users}
        title="Directorio de Pacientes"
        subtitle="Consulta, búsqueda por documento y gestión de registros hospitalarios."
        badge={
          !loading && !error ? (
            <StatusBadge variant="info">
              {displayedPacientes.length} {displayedPacientes.length === 1 ? 'paciente' : 'pacientes'}
            </StatusBadge>
          ) : null
        }
        actions={
          <button
            type="button"
            onClick={() => navigate('/anadirpacientes')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Nuevo Paciente
          </button>
        }
      />

      {/* Barra de búsqueda y filtros */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar pacientes"
            placeholder="Buscar por nombre, DNI, seguro o ciudad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-slate-500">Buscar en:</span>
          {FILTER_LABELS.map(({ key, label }) => {
            const active = activeFilters[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFilter(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-sky-50 text-sky-800 border-sky-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Estados de carga, error y tabla */}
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
      ) : error ? (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">No se pudo cargar el directorio de pacientes</p>
            <p className="text-red-700 mt-0.5">{error}</p>
          </div>
        </div>
      ) : displayedPacientes.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchTerm ? 'Sin coincidencias para la búsqueda' : 'Aún no hay pacientes registrados'}
          description={
            searchTerm
              ? 'Ajusta el término o activa más campos de filtro para ampliar los resultados.'
              : 'Registra el primer paciente para comenzar a agendar citas y consultas.'
          }
          action={
            searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
              >
                Limpiar búsqueda
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/anadirpacientes')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Registrar Paciente
              </button>
            )
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Paciente</th>
                  <th className="px-4 py-3">DNI</th>
                  <th className="px-4 py-3">Edad</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Seguro</th>
                  <th className="px-4 py-3">Ubicación</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {displayedPacientes.map((paciente) => (
                  <tr key={paciente.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-800 font-bold text-xs flex items-center justify-center shrink-0">
                          {paciente.nombre?.charAt(0) || 'P'}
                          {paciente.apellidos?.charAt(0) || ''}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {paciente.nombre || 'No especificado'} {paciente.apellidos || ''}
                          </p>
                          {paciente.email && (
                            <p className="text-xs text-slate-500 truncate">{paciente.email}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {paciente.dni || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {paciente.edad ? `${paciente.edad} años` : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div className="whitespace-nowrap">{paciente.telefono || '—'}</div>
                      {paciente.contactoEmergencia && (
                        <div className="text-xs text-slate-500 truncate max-w-[160px]">
                          Emerg.: {paciente.contactoEmergencia}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {paciente.seguroMedico?.nombre ? (
                        <StatusBadge variant="success">{paciente.seguroMedico.nombre}</StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">Sin seguro</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {paciente.direccion ? (
                        <>
                          <div>
                            {paciente.direccion.ciudad}, {paciente.direccion.provincia}
                          </div>
                          <div className="text-slate-500">{paciente.direccion.departamento}</div>
                        </>
                      ) : (
                        <span className="text-slate-400">No especificada</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          openConfirmDialog(
                            '¿Estás seguro de eliminar este paciente?',
                            paciente.id,
                          )
                        }
                        aria-label={`Eliminar paciente ${paciente.nombre || paciente.id}`}
                        className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                        title="Eliminar paciente"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between">
            <span>
              Mostrando <strong>{displayedPacientes.length}</strong> de{' '}
              <strong>{pacientes.length}</strong> registros
            </span>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.show}
        title="Confirmar Eliminación"
        message={confirmDialog.message}
        onConfirm={handleConfirmDelete}
        onCancel={closeConfirmDialog}
      />
    </div>
  );
};

export default PacientesPage;
