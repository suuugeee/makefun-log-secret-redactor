# makefun-log-secret-redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/suuugeee/makefun-log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/suuugeee/makefun-log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

High-speed Node.js 22 log secret redactor that masks API keys (`[KEY]`), email addresses (`[EMAIL]`), and 16-digit card numbers (`[CARD]`) in strict order while preserving every other byte verbatim.

## Approach

- **Lossless `latin1` byte view**: Since all matching rules are pure ASCII, reading and writing via `latin1` avoids UTF-8 decode/encode overhead while keeping all non-ASCII bytes identical byte-for-byte.
- **CommonJS `node:fs` entrypoint**: Avoids ESM loader/reparse and TypeScript type-stripping startup overhead under `node main.ts`.
- **Anchored `@` email scan + fused card pass**: Eliminates the catastrophic backtracking of the naive email regex by anchoring on literal `@` (`/@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g`) with a 256-byte local-part lookup table, then applies the unrolled card regex directly to untouched chunks (`>= 16` bytes) between `[EMAIL]` boundaries so the output rope is never flattened twice.

## Run it

```sh
node main.ts
```

Optional directory overrides for local testing:

```sh
node main.ts <input_dir> <output_dir>
```

## Verification & Benchmark

- Official scorer (`examples/`): `4/4` passed (`100/100`), byte-for-byte exact.
- Adversarial & fuzz suite: 80 edge cases, 2,000-line chaos fuzz, single-line fuzz, growth stress, multi-byte boundary, and near-miss stress all passed.
- Local `p1-practice.in` (1.82 MB, 30 interleaved rounds via `os.wait4`, net of null entry):
  - Reference: `95.46 ms` CPU (`152.82 ms` total vs `57.36 ms` null)
  - `main.ts`: `15.09 ms` CPU (`72.45 ms` total vs `57.36 ms` null) — **6.33x faster net CPU**

---

<sub>Entered on [make.fun](https://make.fun/?ref=1ypw2hys&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
