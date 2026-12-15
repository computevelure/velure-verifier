# Velure Verifier

**Compute Once. Build Beyond.**

Version 0.1.0 — deterministic replay verification for the text-analysis artifact produced by [Velure Core](https://github.com/computevelure/velure-core).

## Quick start

Requires Node.js 20+ and Git.

```sh
npm install --ignore-scripts
npm test
```

```js
import { createResolver } from 'velure-core';
import { verifyText } from './src/verifier.mjs';
const input = 'Velure Compute';
const artifact = createResolver().resolveText(input);
console.log(verifyText(input, artifact));
```

## Verification procedure

1. Enforce the input byte limit.
2. Validate the supported artifact schema and output digest.
3. Recompute the exact request identity from the supplied original input.
4. Replay text analysis using a separate counting implementation, without accessing the core cache.
5. Compare both output fields and return a structured success or failure result.

Failures distinguish input limit, invalid artifact, identity mismatch and output mismatch. Tests include an intentionally false result with a recomputed digest: integrity alone accepts it, but replay rejects it.

## Trust boundaries

Replay requires the original input and performs the workload again. It is not a succinct proof, zero-knowledge proof, signature, remote attestation, independent third-party validation or blockchain consensus. The verifier and producer use the same specified text semantics and shared digest implementation. A success report is an unsigned local result, not a portable proof. This version supports only the core text-analysis workload; verification of arbitrary workloads is not implemented.

[Website](https://velurecompute.tech) · [Artifact registry](https://github.com/computevelure/velure-artifacts)
