# Diagnostic sidecar sections

Statement ids: complete

## Purpose

Render diagnostic sections for invalid Concord sidecars.

## API

* {#p-d1agn5 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-v7ww36 <m-sjwtwk} **Invalid sidecars.** Concord reports each discovered `.concord` file that is not read because its target is absent, not a regular file, a comment-capable implementation file, a test file whose reading supports inline test identity markers, or another sidecar. The report names the sidecar path and the reason. A malformed or misplaced line in a read sidecar is reported with the sidecar path, line number and text as a malformed or misplaced code reference.

## Dependencies

* `specs/sidecar-target-classification.md` defines which sidecars are eligible to read.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
