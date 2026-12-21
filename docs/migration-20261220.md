# Migration guide for the complete validation gate

Effective 2026-12-20

This migration makes `concord validate` the one authoritative gate for the
project-wide guarantees Concord records. A passing result now includes a
valid accepted module map and a complete, current runtime-coverage result.
The old flags that allowed file-wide relationships or missing unit-test links
to pass are removed. `not-yet-implemented` statements remain readable, but
they block the gate until implementation and unit-test evidence is present.

## Update the module map

If the project has no accepted directory-root module map, validation cannot
pass. Generate a model-assisted proposal with `concord propose-modules
--prompt`, review and accept the intended partition through the proposal
workflow, and apply it. Do not hand-edit the accepted map to make validation
pass. Then finish the selected module worklist, including physical directory
relocations and splitting any spec, code, or unit-test files that mix modules.
Run `concord validate-modules` to inspect module ownership and dependency
findings while migrating; the normal `concord validate` gate includes the same
module check.

## Establish complete runtime coverage

Run `concord spec-coverage` to produce a full measurement. Resolve every
finding under Uncovered, Covered but unspecified, Review file problems, and
Unmeasured execution. An implementation link or a `@tested-by` link alone is
not execution evidence. If a later code, test, specification, relationship,
module, dependency, runner, or configuration change makes the saved
measurement uncertain, run coverage again before validation can pass.

## Remove gate bypasses and finish

Remove `--allow-file-wide` and `--allow-uncovered-code` from package scripts,
build targets, hooks, CI commands, and local instructions. The updated
`concord validate` rejects both flags; they do not provide a temporary pass.
Narrow file-wide links, add specific unit-test links, implement or replace
statements marked `not-yet-implemented`, and resolve all other reported
findings through the relevant Concord tools.

Finish by running:

```sh
concord spec-coverage
concord validate
```

The full coverage measurement must complete without findings, and validation
must end with `Gate: pass`. Record this migration as applied only after both
commands pass.
