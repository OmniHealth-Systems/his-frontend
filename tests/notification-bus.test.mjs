import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  setGlobalNotifier,
  emitNotification,
} from '../src/presentation/shared/context/notificationBus.js';

describe('HIS UPeU notificationBus — Nivel 1 REAL (producción)', () => {
  it('entrega mensaje y tipo al notifier registrado y no duplica llamadas al reemplazarlo', () => {
    const first = [];
    const second = [];
    setGlobalNotifier((message, type) => first.push({ message, type }));
    emitNotification('Comprobante emitido', 'success');
    assert.deepEqual(first, [{ message: 'Comprobante emitido', type: 'success' }]);

    setGlobalNotifier((message, type) => second.push({ message, type }));
    emitNotification('Stock actualizado', 'info');
    assert.equal(first.length, 1);
    assert.deepEqual(second, [{ message: 'Stock actualizado', type: 'info' }]);
  });

  it('usa tipo info por defecto cuando no se especifica', () => {
    let captured = null;
    setGlobalNotifier((message, type) => {
      captured = { message, type };
    });
    emitNotification('Aviso general');
    assert.deepEqual(captured, { message: 'Aviso general', type: 'info' });
  });

  it('no lanza excepción si se limpia el notifier (fallback seguro)', () => {
    setGlobalNotifier(() => {});
    assert.doesNotThrow(() => emitNotification('Sin listeners', 'warning'));
  });
});
