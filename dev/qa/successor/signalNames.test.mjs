// The names of signals that a level uses, offered beside A to H wherever a signal is chosen (w, 2027-01-02).
import assert from 'node:assert/strict';
import { signalNames } from '../../../src/editor/signalField.js';
const level = { settings: { tide: { lowChannel: 'Ebb' } }, ext: { rules: [{ when: { on: 'channelOn', channel: 'Ferry to mill' }, then: [{ do: 'pulse', channel: 'A' }] }], dialogues: { t: { nodes: [{ choices: [{ do: [{ do: 'pulse', channel: 'Crypt' }] }] }] } } }, parts: [{ type: 'door', props: { channel: 'Gate', name: 'Not a signal' } }, { type: 'switch', props: { out: '~btn3', $motion: { channel: 'Lift' } } }] };
assert.deepEqual(signalNames(level), ['Crypt', 'Ebb', 'Ferry to mill', 'Gate', 'Lift']); assert.deepEqual(signalNames(null), []);
console.log('[signalNames] PASS');
