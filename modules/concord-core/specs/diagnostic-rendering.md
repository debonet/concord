# Diagnostic rendering

Statement ids: complete

## Purpose

Render the relationship findings and report data produced by Concord analysis.

## API

* {#s-nvm4py <m-x6ducn} The diagnostic renderer accepts analyzed report data and produces the command's human-readable output text without discovering files, reparsing artifacts, or changing project data.
* {#s-ua0rth <m-x6ducn} Diagnostic section renderers are composed by the report renderer; report composition depends on those section renderers and the relationship data, while the relationship index has no dependency on report-rendering functions.
* {#s-76jlkx <m-x6ducn} The rendering interface is provided by `scripts/diagnostic-rendering.js`; command-level composition consumes the section renderers and report renderer through that module boundary.

## Observable Behaviour


## Dependencies

* `specs/relationship-analysis.md` defines the report data consumed by rendering.
* `specs/command-architecture.md` assigns the rendered project report to `diagnostics`.
