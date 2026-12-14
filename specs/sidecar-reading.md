# Sidecar reading

Statement ids: complete

## Purpose

Read eligible Concord sidecars and expose their normalized virtual source to project source assembly.

## API

* {#s-q7n51v <arch} `faSidecars(dependencies)` returns sidecar-reading methods to the configured project source reader; its read operation returns each eligible sidecar's target path, sidecar path, normalized virtual source text, and virtual-to-target line mapping.

## Observable Behaviour

* {#s-r4c9mx <arch} Sidecar reading delegates target eligibility to the shared sidecar-target classifier, exposes virtual-to-target locations through the sidecar source-mapping boundary, and never modifies the target artifact.

## Dependencies

* `specs/sidecar-target-classification.md` defines which sidecars are eligible for reading.
* `specs/artifact-markers.md` defines sidecar formats and their insertion-only semantics.
* `specs/sidecar-source-mapping.md` defines normalized virtual source and original target line mapping.
* `specs/project-source-reading.md` defines how the composed reader consumes source-reader providers.
