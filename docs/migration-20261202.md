# Migration effective 2026-12-02: remove specifications derived from superseded motives

`concord validate` now refuses every specification statement whose derivation
ancestry reaches a motive marked `superseded-by`. The ancestry follows both
statement roots and inclusions transitively. `concord find-conflicts` excludes
those obsolete statements while they are awaiting removal.

Run `concord validate` and resolve each list (44) entry:

1. Keep the old motive and its text unchanged.
2. Remove each obsolete specification statement. Concord does not rewrite
   specifications in place; if a requirement remains current, add a new
   statement with a new ID rooted in the current motive or specification.
3. Update or remove code and test links to removed statements. Validation
   reports unresolved links until every affected code and test region is
   retargeted to a replacement statement or removed.
4. Run the full test suite and `concord validate` again.

After reviewing this migration and completing its applicable steps, update the
`Concord migrations applied through: YYYY-MM-DD` line in the project's root
`AGENTS.md` to the current date.
