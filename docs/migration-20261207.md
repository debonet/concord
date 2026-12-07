# Concord default motives

Effective 2026-12-07. This migration applies to every project that already
uses Concord.

Concord now supplies three default motives about modularity: minimizing the
system that must be understood and revalidated after a component change,
choosing a module boundary that both establishes correctness independently
and conceals internal complexity, and choosing module size to minimize the
expected lifetime cost of safe change.

## Apply the migration

1. Update Concord to the release that includes this guide.
2. From the project root inside the harness, run `concord init`. Init adds
   packaged default motive files that are missing from `intent/concord-defaults/`
   and leaves identical files unchanged. It also ensures that `intent/` is
   indexed. If a destination exists with different content, init preserves it,
   reports the conflict and stops; compare it with the packaged default and
   resolve the difference before rerunning init.
3. Confirm the three modularity motives appear in the project's Concord tree
   and retain the wording supplied by Concord. Do not rewrite a default motive;
   record a project-specific refinement as a separate motive.
4. Run `concord reamp` and `concord validate`.
5. After completing applicable migrations, update
   `Concord migrations applied through: YYYY-MM-DD` in the project's root
   `AGENTS.md` to today's date.
