# Artifact ID minting

Statement ids: complete

## Purpose

Mint globally unused Concord artifact ID bodies for remapping and migrations.

## API

* {#s-52a7c1 <arch} `fasBodyTaken(vaSpec, aModel)` returns a `Set` of six-character ID bodies found by `/[a-z]-([a-z0-9]{6})/g` in every specification's `sText`, plus every truthy `sBody` in `aModel.vaMarker`.
* {#s-6c183b <arch} `new IdMinter(asBodyTaken)` stores the used-body `Set`; each `.fsId(sType)` call selects an unused random six-character lowercase alphanumeric body, adds it to the set, and returns `${sType}-${body}`.

## Dependencies

* `specs/artifact-model.md` defines specification text and marker records whose IDs occupy the project namespace.
