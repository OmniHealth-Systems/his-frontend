export const PROVINCIAS_POR_DEPARTAMENTO = {
  Lima: ['Lima', 'Callao', 'Huaura'],
  Arequipa: ['Arequipa', 'Caylloma'],
};

export const INITIAL_PACIENTE_FORM = {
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

/**
 * Aplica un cambio de campo al formulario de pacientes.
 * Garantiza que nunca se almacene un SyntheticEvent y reinicia la provincia
 * al cambiar de departamento.
 */
export function applyPacienteFormChange(prev, name, value) {
  const safeValue = typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
  return {
    ...prev,
    [name]: safeValue,
    ...(name === 'departamento' ? { provincia: '' } : {}),
  };
}

/**
 * Prepara el payload para createPaciente manteniendo compatibilidad con el DTO.
 */
export function buildPacientePayload(formData) {
  return {
    ...formData,
    seguroMedico: formData.seguroMedico || null,
  };
}
