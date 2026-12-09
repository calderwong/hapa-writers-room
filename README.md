# Hapa Writers’ Room Prototype

[Public demo](https://calderwong.github.io/hapa-writers-room/) · Original prototype front end, offline and without live data.

Writers’ Room is an Electron app prototype for developing and reviewing writing passes. This repository holds a small source handoff for people and agents who can access GitHub.

The handoff includes two standalone Node modules that use fictional data and built-in Node APIs. The preview adapter validates and normalizes a fictional project and roster. The synthetic writing-pass module exercises a revisioned review lifecycle in memory. Tests for those two scopes live beside the fixtures.

## Run the synthetic tests

Use Node.js 26 LTS and start at the repository root. Both fixtures run offline with Node’s built-in test runner. No package install is needed.

```sh
cd synthetic
node --permission --allow-fs-read=. --test --test-isolation=none adapter.test.mjs writing-pass.test.mjs
```

Expect 14 tests to pass and 0 to fail. The read grant covers the `synthetic/` directory. Both test files run in one process so child processes can stay disabled. The last test checks that network access, child processes, worker threads, file writes and native addons are all denied.

The Electron application and macOS launch have not been validated. The exact canonical writing-pass module is included under `reference/` for source review. It depends on the canonical policy module, which is outside this handoff. The synthetic module implements its own fixture contract.

## Provenance

The canonical local source revision is `a256f6c1c2e7d48cb7edc0c4311b6c1967c93363`. The reference file preserves the exact bytes of `desktop/writing-pass.mjs`, Git blob `7a107ec903f6adb77dcddde406d0b54ee3ebccd2`. It was written by a Hapa agent at CJ’s direction, per the project owner. The standalone modules and fictional fixtures were authored for this handoff’s test scope. This repository starts with the screened source snapshot; canonical history is retained separately.

The included code and authored synthetic test fixtures are MIT-licensed. This README is owned Hapa documentation under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
