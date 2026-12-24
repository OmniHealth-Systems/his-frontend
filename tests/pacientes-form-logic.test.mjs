import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FILE = resolve('src/presentation/components/pacientes/AñadirPacientesPage.jsx');

describe('HIS UPeU AñadirPacientesPage — regresión SyntheticEvent', () => {
  it('elimina handleLocationChange y usa e.target.value con reset de provincia al cambiar departamento', () => {
    const src = readFileSync(FILE, 'utf8');
    assert.doesNotMatch(src, /handleLocationChange/);
    assert.match(src, /name === 'departamento' \? \{ provincia: '' \} : \{\}/);
    assert.match(src, /name="tipoDocumento"/);
    assert.match(src, /name="dni"/);
    assert.match(src, /if \(isSubmitting\) return;/);
  });

  it('modela cambio de departamento y provincia devolviendo strings, nunca eventos', () => {
    const PROVINCIAS = { Lima: ['Lima', 'Callao', 'Huaura'], Arequipa: ['Arequipa', 'Caylloma'] };
    let state = { departamento: '', provincia: '' };
    const onChange = (e) => {
      const { name, value } = e.target;
      state = { ...state, [name]: value, ...(name === 'departamento' ? { provincia: '' } : {}) };
    };

    onChange({ target: { name: 'departamento', value: 'Lima' } });
    assert.equal(state.departamento, 'Lima');
    assert.equal(state.provincia, '');
    assert.deepEqual(PROVINCIAS[state.departamento], ['Lima', 'Callao', 'Huaura']);

    onChange({ target: { name: 'provincia', value: 'Callao' } });
    assert.equal(typeof state.provincia, 'string');
    assert.equal(state.provincia, 'Callao');

    onChange({ target: { name: 'departamento', value: 'Arequipa' } });
    assert.equal(state.provincia, '');
  });
});
