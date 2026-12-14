# Gate footer rendering

Statement ids: complete

## Purpose

Render the final one-line summary of a Concord validation result.

## API

* {#s-x24lok <arch} `fsGatePassFooter()` returns `Gate: pass`.
* {#s-vl8e8z <arch} `fsGateRefusalFooter(n)` returns `Gate: refused, <n> entries` with the supplied refusal count.

## Dependencies

* `specs/validation-policy.md` defines the gate decision and refusal count passed to the renderer.
