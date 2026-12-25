export const TERMINAL_LAB_STATES = new Set(['ENTREGADA', 'CANCELADA']);

/**
 * Indica si una orden de laboratorio está en un estado terminal
 * (no modificable según contrato ba0cde7 de Codex).
 */
export function isOrdenTerminal(estado) {
  return TERMINAL_LAB_STATES.has(String(estado ?? '').trim().toUpperCase());
}

/**
 * Variante visual semántica para StatusBadge según estado real de Laboratorio.
 */
export function getOrderBadgeVariant(estado) {
  const normalized = String(estado ?? '').trim().toUpperCase();
  if (normalized === 'PENDIENTE') return 'warning';
  if (normalized === 'RESULTADOS_LISTOS' || normalized === 'ENTREGADA') return 'success';
  if (normalized === 'CANCELADA') return 'danger';
  return 'info';
}

/**
 * Clasifica errores HTTP de registro de resultados (ba0cde7):
 * 409 conflicto por orden cerrada o cambio incompatible, 404 detalle ajeno/inexistente.
 */
export function classifyLaboratorioError(error) {
  const status = error?.response?.status ?? null;
  if (status === 409) {
    return {
      status,
      shouldRefresh: true,
      shouldCloseModal: true,
      message: 'Esta orden ya está cerrada o fue modificada en paralelo. Se actualizará el listado.',
    };
  }
  if (status === 404) {
    return {
      status,
      shouldRefresh: true,
      shouldCloseModal: true,
      message: 'La orden o el examen seleccionado no existe o no está disponible.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      status,
      shouldRefresh: false,
      shouldCloseModal: true,
      message: 'No tienes autorización para modificar esta orden de laboratorio.',
    };
  }
  return {
    status,
    shouldRefresh: false,
    shouldCloseModal: false,
    message: 'Error al registrar resultado de laboratorio.',
  };
}
