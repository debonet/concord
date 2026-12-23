# Observation remapping

Statement ids: complete

## Purpose

Assign observation identities and stamp eligible interactive-check targets during remapping.

## Observable Behaviour

* {#s-xc3m7q <arch} **Stamping interactive targets.** `--assign` stamps each unstamped
  resolving `i` target in an entry that is not malformed with its line's
  current hash.
* {#s-pu8x3m <arch} `--assign` does not change a target's recorded stamp, whether
  that stamp is current or stale.
* {#s-f10zxs <arch} `--assign` does not remove any target from an observation entry.
* {#s-hxmtfy <arch} `--assign` changes no target in a malformed observation entry.
* {#s-q1vbs8 <arch} `--assign` changes no other character of the observations
  file.
* {#s-xx6i82 <arch} For each minted observation id, `--assign` prints one line in
  the form `<file path>:<line>  <new id>  <title opening words>`.

## API

* {#s-k4mjac <arch} `fvsLineAssignObservations(reader, aModel, minter)` returns rewritten observation-file lines and writes the resulting observation changes through the reader.

## Dependencies

* `specs/observations/observations.md` defines observation records and their target references.
* `specs/artifact-id-minting.md` defines unique identity allocation.
* `specs/project-source-reading.md` defines the reader write boundary.
