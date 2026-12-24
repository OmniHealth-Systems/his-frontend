import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft, ShieldCheck, Phone, MapPin, User } from 'lucide-react';
import { createPaciente } from '@/infrastructure/Services/pacientes.service';
import Alert from '@/presentation/common/Alert';
import PageHeader from '@/presentation/common/PageHeader';

const PROVINCIAS_POR_DEPARTAMENTO = {
  Lima: ['Lima', 'Callao', 'Huaura'],
  Arequipa: ['Arequipa', 'Caylloma'],
};

const INITIAL_FORM = {
  nombre: '',
  apellidos: '',
  edad: '',
  email: '',
  fechaNacimiento: '',
  sexo: 'FEMENINO',
  estadoCivil: 'SOLTERO',
  telefono: '',
  nacionalidad: '',
  direccion: '',
  tipoDocumento: 'DNI',
  dni: '',
  contactoEmergencia: '',
  seguroMedico: '',
  departamento: '',
  provincia: '',
  ciudad: '',
};

const AñadirPacientesPage = ({ onSuccess, segurosMedicos }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const segurosMedicosList = segurosMedicos || [];
  const provinciasDisponibles = PROVINCIAS_POR_DEPARTAMENTO[formData.departamento] || [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'departamento' ? { provincia: '' } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setAlert({ show: false, type: '', message: '' });

    try {
      await createPaciente({
        ...formData,
        seguroMedico: formData.seguroMedico || null,
      });
      setAlert({
        show: true,
        type: 'success',
        message: 'Paciente registrado correctamente.',
      });
      setFormData(INITIAL_FORM);
      if (onSuccess) onSuccess();
    } catch {
      setAlert({
        show: true,
        type: 'error',
        message: 'No se pudo registrar el paciente. Verifica los datos e inténtalo nuevamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserPlus}
        title="Registrar Paciente"
        subtitle="Completa los datos personales, de contacto, ubicación y cobertura médica."
        actions={
          <button
            type="button"
            onClick={() => navigate('/pacientes')}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver al directorio
          </button>
        }
      />

      {alert.show && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ show: false, type: '', message: '' })}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sección 1: Datos Personales */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <User className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Datos personales</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pac-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre *
              </label>
              <input
                id="pac-nombre"
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-apellidos" className="block text-xs font-semibold text-slate-700 mb-1">
                Apellidos *
              </label>
              <input
                id="pac-apellidos"
                type="text"
                name="apellidos"
                value={formData.apellidos}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-edad" className="block text-xs font-semibold text-slate-700 mb-1">
                Edad *
              </label>
              <input
                id="pac-edad"
                type="number"
                name="edad"
                min="0"
                max="120"
                value={formData.edad}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-tipodoc" className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de documento
              </label>
              <select
                id="pac-tipodoc"
                name="tipoDocumento"
                value={formData.tipoDocumento}
                onChange={handleInputChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value="DNI">DNI</option>
                <option value="CE">Carnet de Extranjería</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>

            <div>
              <label htmlFor="pac-dni" className="block text-xs font-semibold text-slate-700 mb-1">
                N.° documento *
              </label>
              <input
                id="pac-dni"
                type="text"
                name="dni"
                value={formData.dni}
                onChange={handleInputChange}
                required
                placeholder="Ej. 12345678"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Correo electrónico *
              </label>
              <input
                id="pac-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="paciente@correo.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Sección 2: Datos de Contacto */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Phone className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Datos de contacto</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pac-telefono" className="block text-xs font-semibold text-slate-700 mb-1">
                Teléfono *
              </label>
              <input
                id="pac-telefono"
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-nacionalidad" className="block text-xs font-semibold text-slate-700 mb-1">
                Nacionalidad *
              </label>
              <input
                id="pac-nacionalidad"
                type="text"
                name="nacionalidad"
                value={formData.nacionalidad}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pac-emergencia" className="block text-xs font-semibold text-slate-700 mb-1">
                Contacto de emergencia *
              </label>
              <input
                id="pac-emergencia"
                type="text"
                name="contactoEmergencia"
                value={formData.contactoEmergencia}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Sección 3: Dirección */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Ubicación y domicilio</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pac-departamento" className="block text-xs font-semibold text-slate-700 mb-1">
                Departamento *
              </label>
              <select
                id="pac-departamento"
                name="departamento"
                value={formData.departamento}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value="">Selecciona departamento</option>
                <option value="Lima">Lima</option>
                <option value="Arequipa">Arequipa</option>
              </select>
            </div>

            <div>
              <label htmlFor="pac-provincia" className="block text-xs font-semibold text-slate-700 mb-1">
                Provincia *
              </label>
              <select
                id="pac-provincia"
                name="provincia"
                value={formData.provincia}
                onChange={handleInputChange}
                required
                disabled={provinciasDisponibles.length === 0}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 disabled:text-slate-400 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value="">
                  {provinciasDisponibles.length > 0
                    ? 'Selecciona provincia'
                    : 'Elige primero un departamento'}
                </option>
                {provinciasDisponibles.map((provincia) => (
                  <option key={provincia} value={provincia}>
                    {provincia}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pac-ciudad" className="block text-xs font-semibold text-slate-700 mb-1">
                Ciudad / distrito *
              </label>
              <input
                id="pac-ciudad"
                type="text"
                name="ciudad"
                value={formData.ciudad}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Sección 4: Seguro Médico */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Seguro médico</h2>
          </div>

          <div className="max-w-sm">
            <label htmlFor="pac-seguro" className="block text-xs font-semibold text-slate-700 mb-1">
              Tipo de seguro *
            </label>
            <select
              id="pac-seguro"
              name="seguroMedico"
              value={formData.seguroMedico}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              <option value="">Selecciona seguro médico</option>
              {segurosMedicosList.map((seguro) => (
                <option key={seguro.id} value={seguro.id}>
                  {seguro.nombre}
                </option>
              ))}
              <option value="ninguno">Ninguno (Particular)</option>
            </select>
          </div>
        </section>

        {/* Acciones */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/pacientes')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            {isSubmitting ? 'Guardando...' : 'Registrar paciente'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AñadirPacientesPage;
