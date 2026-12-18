> {#m-9cpj4x}
> ### Prompt 2: Make project-wide checks use Concord’s indexes
>
> Audit and improve Concord so project-wide checks use its parsed indexes instead of rereading and reparsing raw project files whenever possible.
>
> Follow Concord’s specs-before-code process: first document the intended index and raw-file boundaries, then run `bin/concord remap` and `bin/concord validate`, and implement from those specifications. Add tests and documentation. Run the full test suite and `bin/concord validate` afterward.
>
> Inspect diagnostics, validation, coverage, queries, tree generation, and other project-wide commands. For each one, identify where it reads raw files and determine whether that read is needed to build or update the index, or whether the check could use indexed records instead.
>
> Requirements:
>
> - Raw files may be read to construct or incrementally update the index. Checks over an already-current index should query that index rather than rescan source files.
> - Keep index construction, index freshness checks, and index queries as distinct operations with clear interfaces.
> - Update only files known to have changed; maintain the index’s cross-file relationships and project-wide aggregates when entries are added, changed, or deleted.
> - If freshness cannot be established safely, rebuild the necessary index data or report the fallback. Do not silently use stale index contents.
> - Add tests that instrument or stub raw-file reads to prove that project-wide checks do not reread unchanged files after index construction.
> - Preserve current command output and validation behavior unless a specification explicitly changes it. Include a full-rebuild path so the index itself can be checked.
> - Document which commands build or update the index, which query it, and how an agent can request a full rebuild.
