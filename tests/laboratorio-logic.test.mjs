import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isOrdenTerminal,
  getOrderBadgeVariant,
  classifyLaboratorioError,
} from '../src/presentation/pages/laboratorioLogic.js';

describe('HIS UPeU laboratorioLogic — Nivel 1 REAL (contrato ba0cde7)', () => {
  it('identifica ENTREGADA y CANCELADA como estados terminales no modificables', () => {
    assert.equal(isOrdenTerminal('ENTREGADA'), true);
    assert.equal(isOrdenTerminal('cancelada'), true);
    assert.equal(isOrdenTerminal('PENDIENTE'), false);
    assert.equal(isOrdenTerminal('RESULTADOS_LISTOS'), false);
  });

  it('mapea variantes visuales de estado de orden correctamente', () => {
    assert.equal(getOrderBadgeVariant('PENDIENTE'), 'warning');
    assert.equal(getOrderBadgeVariant('RESULTADOS_LISTOS'), 'success');
    assert.equal(getOrderBadgeVariant('ENTREGADA'), 'success');
    assert.equal(getOrderBadgeVariant('CANCELADA'), 'danger');
    assert.equal(getOrderBadgeVariant('EN_PROCESO'), 'info');
  });

  it('clasifica 409 Conflict y 404 Not Found pidiendo cerrar modal y refrescar listado', () => {
    const c409 = classifyLaboratorioError({ response: { status: 409 } });
    assert.equal(c409.shouldCloseModal, true);
    assert.equal(c409.shouldRefresh, true);

    const c404 = classifyLaboratorioError({ response: { status: 404 } });
    assert.equal(c404.shouldCloseModal, true);
    assert.equal(c404.shouldRefresh, true);

    const c500 = classifyLaboratorioError({ response: { status: 500 } });
    assert.equal(c500.shouldCloseModal, false);
    assert.equal(c500.shouldRefresh, false);
  });
});
