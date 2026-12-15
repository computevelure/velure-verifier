import { identifyText, verifyArtifact } from 'velure-core';

export const VERIFIER = 'velure:text-replay@1';
const DEFAULT_LIMIT = 256 * 1024;
const MAX_LIMIT = 4 * 1024 * 1024;

// A separate counting implementation, not a call to the cached core resolver.
function replay(input) {
  let words = 0, characters = 0, inWord = false;
  for (const character of input) {
    characters++;
    const whitespace = /\s/u.test(character);
    if (!whitespace && !inWord) words++;
    inWord = !whitespace;
  }
  return { words, characters };
}

export function verifyText(input, artifact, { maxInputBytes = DEFAULT_LIMIT } = {}) {
  if (!Number.isSafeInteger(maxInputBytes) || maxInputBytes < 1 || maxInputBytes > MAX_LIMIT)
    throw new RangeError('maxInputBytes must be between 1 and 4194304');
  if (typeof input !== 'string') throw new TypeError('Expected a string');
  const reject = code => ({ ok: false, verifier: VERIFIER, code });
  if (Buffer.byteLength(input, 'utf8') > maxInputBytes) return reject('INPUT_LIMIT');
  if (!verifyArtifact(artifact)) return reject('INVALID_ARTIFACT');
  const id = identifyText(input);
  if (artifact.id !== id) return reject('IDENTITY_MISMATCH');
  const expected = replay(input);
  if (artifact.words !== expected.words || artifact.characters !== expected.characters)
    return reject('OUTPUT_MISMATCH');
  return { ok: true, verifier: VERIFIER, code: 'VERIFIED_BY_REPLAY',
    id, outputDigest: artifact.outputDigest, expected };
}
