# Query state transitions

Statement ids: complete

## Purpose

Map query command flags to human-check verdict transitions and their reset behavior.

## API

* {#s-t2f62k <arch} `asVerdictForFlag` maps `--pass`, `--fail`, `--unable`, and `--reopen` to `pass`, `fail`, `unable`, and `reopen`, respectively.
* {#s-n2gmnc <arch} `asVerdictReset` is the set `{"reset", "reopen", "unable"}`.
* {#s-24s1qb <arch} `asFlagNote` is the set `{"--pass", "--fail", "--unable"}`; these verdict flags accept a `--note` value.

## Dependencies

* `specs/human-checks.md` defines the recorded verdicts and their status effects.



