import assert from 'node:assert/strict';
import test from 'node:test';
import { packTokensToPayload, unpackTokensFromPayload } from '../src/utils/shareLink.ts';

test('round-trips complete tokens across varint boundaries', () => {
  const tokens = [0, 127, 128, 16383, 16384, 200019];
  assert.deepEqual(unpackTokensFromPayload(packTokensToPayload(tokens)), tokens);
  assert.deepEqual(unpackTokensFromPayload(''), []);
});

test('rejects a truncated token even after complete tokens', () => {
  for (const bytes of [[0x80], [1, 0x80], [1, 0x80, 0x80]]) {
    const payload = Buffer.from(bytes).toString('base64url');
    assert.throws(() => unpackTokensFromPayload(payload), {
      message: 'Corrupted mystery link payload',
    });
  }
});
