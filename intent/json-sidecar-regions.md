# JSON sidecar regions

> {#m-grzw3i} USER: # Bug report: JSON sidecar regions collapse to package.json:1
>
> Affected area: Concord’s JSON sidecar virtual-line mapping
> Reproduced in: @debonet/es6pacts
>
> ## Steps to reproduce
>
> 1. Add package.json.concord as an insertion-only unified diff targeting package.json.
> 2. Place body-scoped @implements and @tested-by directives before the relevant dependency properties, using exact context lines.
> 3. Run npm run diagnostics and npm run validate.
>
> The sidecar is read successfully, and the directives resolve to current statement and test IDs.
>
> ## Expected
>
> Each directive group maps through the sidecar’s virtual line map to the corresponding original package.json region. A test unit that proves a statement implemented by that region should be accepted.
>
> ## Actual
>
> Diagnostics maps all 17 dependency implementation groups to package.json lines 1–1, reported as empty source. It rejects 28 associated @tested-by links with “named test unit proves no statement implemented in this region.” Validation refuses 45 entries.
>
> Relevant project artifacts: package.json.concord, Pact specification, and the likely mapping path in spec-map.js.
>
> ## Verification
>
> Pact Jest passes 98/98 and coverage reports no uncovered regions. The remaining failure is concord validate, isolated to the sidecar regions above. The observer-isolation test now passes; no es6tasks change is needed.
