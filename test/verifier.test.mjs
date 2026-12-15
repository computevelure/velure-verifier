import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createResolver, verifyArtifact } from 'velure-core';
import { verifyText, VERIFIER } from '../src/verifier.mjs';

const resolve = input => createResolver().resolveText(input);

test('replays valid artifacts including whitespace and Unicode', () => {
  for (const input of ['', ' \t\n', 'Velure Compute', '  one\t two\nthree ', '😀 café', '\uFEFFalpha\u00a0beta', 'a\u200bb', 'e\u0301', '\ud800']) {
    const artifact = resolve(input);
    const result = verifyText(input, artifact);
    assert.equal(result.ok, true, JSON.stringify(input));
    assert.equal(result.verifier, VERIFIER);
    assert.equal(result.id, artifact.id);
    assert.equal(result.outputDigest, artifact.outputDigest);
    assert.deepEqual(result.expected, { words: artifact.words, characters: artifact.characters });
  }
});
test('rejects wrong input even when output counts match', () => {
  assert.equal(verifyText('dog', resolve('cat')).code, 'IDENTITY_MISMATCH');
  assert.equal(verifyText('cat ', resolve('cat')).ok, false);
});
test('rejects missing or damaged artifacts', () => {
  assert.equal(verifyText('hello', null).code, 'INVALID_ARTIFACT');
  assert.equal(verifyText('hello', { ...resolve('hello'), words: 0 }).code, 'INVALID_ARTIFACT');
  assert.equal(verifyText('hello', { ...resolve('hello'), schema: 'unknown' }).code, 'INVALID_ARTIFACT');
});
test('detects false output even after attacker recomputes digest', () => {
  const forged = { ...resolve('hello world'), words: 1 };
  forged.outputDigest = createHash('sha256').update(JSON.stringify([forged.schema, forged.id, forged.task, forged.words, forged.characters])).digest('hex');
  assert.equal(verifyArtifact(forged), true);
  assert.deepEqual(verifyText('hello world', forged), {
    ok: false, verifier: VERIFIER, code: 'OUTPUT_MISMATCH'
  });
});
test('enforces input byte limit and validates configuration', () => {
  assert.equal(verifyText('😀', resolve('😀'), { maxInputBytes: 3 }).code, 'INPUT_LIMIT');
  assert.equal(verifyText('😀', resolve('😀'), { maxInputBytes: 4 }).ok, true);
  assert.throws(() => verifyText(42, null), TypeError);
  assert.throws(() => verifyText('x', null, { maxInputBytes: 0 }), RangeError);
});
