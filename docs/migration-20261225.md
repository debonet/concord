# Migration 2026-12-25: project boundaries and Git subprojects


This migration applies when a Concord project has a nested repository or subtree, or chooses to convert an accepted directory module into an independently versioned Git subproject.

## Parent currently indexes child files

1. Identify every nested `.git` directory and `.git` file beneath the parent project, including submodule and worktree checkouts. Also identify subtree roots that have no `.git` marker.
2. Assign each project a stable `project_id`. Keep the id with the project when its checkout moves. Do not reuse a child id in the parent.
3. Add each child root to the parent's `child_projects` settings with its project id, path, kind (`git-subproject` or explicitly configured `subtree`), and whether it is required.
4. Ensure each child has its own adopting `AGENTS.md`, `concord.json`, and accepted module map. Child ownership and ids remain local to the child. Child validation uses the globally installed Concord command; see the global-install section of the [2026-12-26 migration](migration-20261226.md).
5. Run parent diagnostics and validation. Resolve parent-owned references or module roots that cross the child boundary. The parent index must exclude child files before assigning ownership.

When a child repository is the backing for an existing parent module, add that module's stable id as `module_id` and set `required` to `true`. The parent's accepted module entry keeps the same id and name, uses the child root as its directory, and has an empty `source_files` list. The child accepted map must contain exactly one module with the same id and name. A nested project that is independent of all parent modules omits `module_id`.

Do not run a parent-wide move or rename over a child root. Child changes are performed and validated in the child project.

## Convert a directory module to a Git subproject

This conversion is optional. It does not happen as a side effect of module proposal or validation. First choose and provide the repository location and decide how its Git history will be preserved. Concord does not create the remote, fetch, push, publish, or contact a Git host.

Treat conversion as a separately approved project migration. This migration guide is the application procedure; `concord propose-modules --apply` does not perform it. Before moving files, record the human-provided repository location and project id, inventory the full module file set and all path-dependent references, verify source and target roots, sidecars, module ownership, and child configuration, and stop without edits if anything is missing, overlapping, occupied, or ambiguous. Confirm that the target repository is already available locally and that the human-selected location is the intended child root. Plan the Git history-preserving transfer before changing the working tree. If preserving history requires a Git operation or external utility, show that operation as part of the preflight and use only the chosen local repository; do not create a remote or contact a Git host. The reference inventory includes source and test imports, test setup, build configuration, package scripts, generated-file declarations, sidecar paths, scripts, hooks, and documentation. Apply the filesystem and configuration changes as one reviewed migration, then run validation in the child and parent. Concord proposal application and validation do not perform this conversion automatically.

The migration retains the module id, name, all artifact ids, specification and motive text, roots, flags, and integrity hashes. Existing `.git` metadata is never overwritten. If interrupted, compare the repository, file set, and configuration with the preflight record and resolve the discrepancy before continuing; do not guess whether a Git operation succeeded.

## Projects with readable directory modules

Projects with no child repositories and no selected conversion need only apply the boundary-exclusion update. Ordinary directory modules remain valid indefinitely.
