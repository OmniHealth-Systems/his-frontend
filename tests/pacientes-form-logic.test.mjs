import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PACIENTE_FORM,
  PROVINCIAS_POR_DEPARTAMENTO,
  applyPacienteFormChange,
  buildPacientePayload,
} from '../src/presentation/components/pacientes/pacienteFormLogic.js';

describe('HIS UPeU pacienteFormLogic — Nivel 1 REAL (lógica de producción)', () => {
  it('reinicia provincia al cambiar departamento y mantiene strings válidos', () => {
    let state = { ...INITIAL_PACIENTE_FORM };
    state = applyPacienteFormChange(state, 'departamento', 'Lima');
    assert.equal(state.departamento, 'Lima');
    assert.equal(state.provincia, '');
    assert.deepEqual(PROVINCIAS_POR_DEPARTAMENTO[state.departamento], [
      'Lima',
      'Callao',
      'Huaura',
    ]);

    state = applyPacienteFormChange(state, 'provincia', 'Callao');
    assert.equal(state.provincia, 'Callao');

    state = applyPacienteFormChange(state, 'departamento', 'Arequipa');
    assert.equal(state.departamento, 'Arequipa');
    assert.equal(state.provincia, '');
  });

  it('ignora objetos o SyntheticEvents y nunca los guarda en el estado', () => {
    const fakeEvent = { target: { value: 'Lima' }, preventDefault: () => {} };
    const next = applyPacienteFormChange(INITIAL_PACIENTE_FORM, 'provincia', fakeEvent);
    assert.equal(typeof next.provincia, 'string');
    assert.equal(next.provincia, '');
  });

  it('normaliza seguroMedico vacío a null en el payload final', () => {
    const payloadSinSeguro = buildPacientePayload(INITIAL_PACIENTE_FORM);
    assert.equal(payloadSinSeguro.seguroMedico, null);

    const payloadConSeguro = buildPacientePayload({
      ...INITIAL_PACIENTE_FORM,
      seguroMedico: 'EsSalud',
      tipoDocumento: 'DNI',
      dni: '12345678',
    });
    assert.equal(payloadConSeguro.seguroMedico, 'EsSalud');
    assert.equal(payloadConSeguro.tipoDocumento, 'DNI');
    assert.equal(payloadConSeguro.dni, '12345678');
  });
});
