# Working on Hapa Writers’ Room Prototype

Read the [project guide](README.md) and inspect the files in this checkout before making changes. The [Hapa front door](https://github.com/calderwong/hapa) describes shared conventions.

## Scope

This edition covers the public fictional project adapter and writing-pass lifecycle.

## Verification

Run `node --test synthetic/adapter.test.mjs synthetic/writing-pass.test.mjs`. Check that invalid roster data is rejected and a revision keeps its review history.

## Data and ownership

Treat `reference/` as source evidence. The referenced policy dependency and desktop application are outside this handoff. Keep real writing, private projects and author rosters out. Preserve unrelated edits. Keep credentials, private records and generated working data out of Git. Report what you checked, what changed and any steps you could not verify.

## Code and documentation always sync — 2026-12-25

Push what you commit, at once. Code and documentation always sync to this repository's home on GitHub, public or private, and nobody asks Calder about it. Data that a running copy made follows `.hapa/sync.json`; without a rule it stays. Keys never go. Never force. The rule: [Code, documentation and data](https://github.com/calderwong/hapa/blob/main/docs/CODE_DOCS_AND_DATA.md).
