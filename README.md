# Hapa Writers’ Room Prototype

[Public demo](https://calderwong.github.io/hapa-writers-room/) · Original prototype front end, offline and without live data.

Writers’ Room is an Electron app prototype for developing and reviewing writing passes. This repository holds a small source handoff for people and agents who can access GitHub.

The handoff includes two standalone Node modules that use fictional data and built-in Node APIs. The preview adapter validates and normalizes a fictional project and roster. The synthetic writing-pass module exercises a revisioned review lifecycle in memory. Tests for those two scopes live beside the fixtures.

```sh
node --test synthetic/adapter.test.mjs synthetic/writing-pass.test.mjs
```

The Electron application and macOS launch have not been validated. The exact canonical writing-pass module is included under `reference/` for source review. It depends on the canonical policy module, which is outside this handoff. The synthetic module implements its own fixture contract.

## Provenance

The canonical local source revision is `a256f6c1c2e7d48cb7edc0c4311b6c1967c93363`. The reference file preserves the exact bytes of `desktop/writing-pass.mjs`, Git blob `7a107ec903f6adb77dcddde406d0b54ee3ebccd2`. It was written by a Hapa agent at CJ’s direction, per the project owner. The standalone modules and fictional fixtures were authored for this handoff’s test scope. This repository starts with the screened source snapshot; canonical history is retained separately.

The included code and authored synthetic test fixtures are MIT-licensed. This README is owned Hapa documentation under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).


## Maintainer checks

See the [agent guide](AGENTS.md) for verification steps and data boundaries. The [manifest](hapa-node.json) identifies this project. A checkout alone does not start a service.

## Interface coverage

| Capability | UI | API | CLI | Data source | Authorization | Verification | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Review the public fictional project adapter and writing-pass lifecycle | Offline demo | In-memory synthetic modules | Node test runner | Fictional project and roster | Public examples only | [Scoped check](AGENTS.md#verification) | Public handoff |
