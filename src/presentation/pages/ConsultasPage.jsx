import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Stethoscope, Plus, FlaskConical, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { getConsultas, registrarConsulta } from '@/infrastructure/Services/consultas.service';
import { getPacientes } from '@/infrastructure/Services/pacientes.service';
import { getDoctores } from '@/infrastructure/Services/usuarios.service';
import PageHeader from '@/presentation/common/PageHeader';
import EmptyState from '@/presentation/common/EmptyState';
import StatusBadge from '@/presentation/common/StatusBadge';

export default function ConsultasPage() {
  useAuth0();
  const [consultas, setConsultas] = useState([]);
  const [, setPacientes] = useState([]);
  const [, setDoctores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    pacienteId: '',
    doctorId: '',
    motivoConsulta: '',
    anamnesis: '',
    examenFisico: '',
    planTratamiento: '',
    requiereExamenLaboratorio: false,
    examenesSolicitados: '',
    signosVitales: {
      presionArterial: '120/80',
      frecuenciaCardiaca: 72,
      temperatura: 36.5,
      peso: 70,
      talla: 170,
      saturacionOxigeno: 98,
    },
    diagnosticos: [
      { codigoCie10: 'J00', descripcion: 'Rinofaringitis aguda [resfriado común]', tipo: 'DEFINITIVO' },
    ],
    recetas: [
      {
        medicamento: 'Paracetamol 500mg',
        dosis: '1 tableta',
        frecuencia: 'Cada 8 horas',
        duracion: '3 días',
        indicaciones: 'Tomar después de los alimentos',
      },
    ],
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [consultasData, pacientesData, doctoresData] = await Promise.allSettled([
        getConsultas(),
        getPacientes(),
        getDoctores(),
      ]);

      if (consultasData.status === 'fulfilled') setConsultas(consultasData.value || []);
      if (pacientesData.status === 'fulfilled') setPacientes(pacientesData.value || []);
      if (doctoresData.status === 'fulfilled') setDoctores(doctoresData.value || []);
    } catch (error) {
      console.error('Error loading clinical data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!showModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShowModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        pacienteId: Number(formData.pacienteId),
        doctorId: Number(formData.doctorId),
      };
      await registrarConsulta(payload);
      setNotification({
        type: 'success',
        message: 'Consulta registrada correctamente. Las órdenes de laboratorio asociadas fueron notificadas.',
      });
      setShowModal(false);
      loadData();
    } catch {
      setNotification({
        type: 'error',
        message: 'No se pudo registrar la consulta médica. Verifica los datos e intenta nuevamente.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Stethoscope}
        title="Consultas Clínicas"
        subtitle="Diagnósticos CIE-10, signos vitales, recetas y solicitud de exámenes de laboratorio."
        badge={
          !loading ? (
            <StatusBadge variant="info">
              {consultas.length} {consultas.length === 1 ? 'consulta' : 'consultas'}
            </StatusBadge>
          ) : null
        }
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Nueva Consulta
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
      ) : consultas.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No hay consultas registradas"
          description="Crea la primera consulta médica para registrar motivos, anamnesis, plan de tratamiento y órdenes de laboratorio."
          action={
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Registrar consulta
            </button>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Paciente</th>
                  <th className="px-4 py-3">Médico</th>
                  <th className="px-4 py-3">Motivo</th>
                  <th className="px-4 py-3">Laboratorio</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {consultas.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      #{c.id}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {new Date(c.fechaConsulta).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      Paciente #{c.pacienteId}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      Dr. #{c.doctorId}
                    </td>
                    <td className="px-4 py-3 text-slate-900 font-medium max-w-xs truncate">
                      {c.motivoConsulta}
                    </td>
                    <td className="px-4 py-3">
                      {c.requiereExamenLaboratorio ? (
                        <StatusBadge variant="warning">
                          <FlaskConical className="w-3 h-3" aria-hidden="true" />
                          Solicitado
                        </StatusBadge>
                      ) : (
                        <span className="text-xs text-slate-500">No requerido</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant="success">{c.estado || 'REGISTRADA'}</StatusBadge>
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
          aria-labelledby="nueva-consulta-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <h2 id="nueva-consulta-title" className="text-lg font-bold text-slate-900">
                Registro de Consulta Médica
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="consulta-paciente" className="block text-xs font-semibold text-slate-700 mb-1">
                    Paciente ID *
                  </label>
                  <input
                    id="consulta-paciente"
                    type="number"
                    required
                    min="1"
                    value={formData.pacienteId}
                    onChange={(e) => setFormData({ ...formData, pacienteId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Ej. 1"
                  />
                </div>
                <div>
                  <label htmlFor="consulta-doctor" className="block text-xs font-semibold text-slate-700 mb-1">
                    Médico ID *
                  </label>
                  <input
                    id="consulta-doctor"
                    type="number"
                    required
                    min="1"
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Ej. 1"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="consulta-motivo" className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo de Consulta *
                </label>
                <input
                  id="consulta-motivo"
                  type="text"
                  required
                  value={formData.motivoConsulta}
                  onChange={(e) => setFormData({ ...formData, motivoConsulta: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Ej. Fiebre persistente y malestar general"
                />
              </div>

              <div>
                <label htmlFor="consulta-anamnesis" className="block text-xs font-semibold text-slate-700 mb-1">
                  Anamnesis y Examen Físico
                </label>
                <textarea
                  id="consulta-anamnesis"
                  rows={2}
                  value={formData.anamnesis}
                  onChange={(e) => setFormData({ ...formData, anamnesis: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Paciente refiere 3 días de evolución..."
                />
              </div>

              <div>
                <label htmlFor="consulta-plan" className="block text-xs font-semibold text-slate-700 mb-1">
                  Plan de Tratamiento
                </label>
                <textarea
                  id="consulta-plan"
                  rows={2}
                  value={formData.planTratamiento}
                  onChange={(e) => setFormData({ ...formData, planTratamiento: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  placeholder="Reposo e hidratación constante..."
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.requiereExamenLaboratorio}
                    onChange={(e) =>
                      setFormData({ ...formData, requiereExamenLaboratorio: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-sky-700"
                  />
                  <FlaskConical className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  Solicitar exámenes de laboratorio
                </label>
                {formData.requiereExamenLaboratorio && (
                  <input
                    type="text"
                    aria-label="Exámenes solicitados"
                    value={formData.examenesSolicitados}
                    onChange={(e) =>
                      setFormData({ ...formData, examenesSolicitados: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    placeholder="Ej. Hemograma completo, glucosa en ayunas"
                  />
                )}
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
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? 'Guardando...' : 'Guardar consulta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
