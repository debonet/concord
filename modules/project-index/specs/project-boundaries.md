# Project Boundaries

Statement ids: complete

## Project identity and configured children

* {#s-6g7x4c <m-6g7x4b} `concord.json` may contain a stable `project_id` in the form `project-` plus 16 lowercase hexadecimal characters; Concord never derives it from a path, Git remote, module composition, or artifact identity.
* {#s-6g7x4d <m-6g7x4b} A project without child-project boundaries may omit `project_id` for backward compatibility; a project that declares a child boundary must have a valid, unique-within-that-boundary-set project id.
* {#s-6g7x4e <m-6g7x4b} `child_projects` is an optional array of records with `project_id`, project-relative `path`, `kind` (`git-subproject` or `subtree`), and `required` boolean; each path names exactly one child project root.
* {#s-6g7x4f <m-6g7x4b} A `git-subproject` boundary requires the configured child root to contain a `.git` directory or a regular `.git` file; a `subtree` boundary is explicit and may omit `.git`.
* {#s-6g7x4g <m-6g7x4b} Child project ids and normalized paths are unique, child roots are safe project-relative paths inside the parent root, and child roots may not overlap or nest one another.
* {#s-6g7x4h <m-6g7x4b} A configured child root that is missing, not a directory, has an unreadable Git marker when required, or lacks an adopting root `AGENTS.md` marker and valid `concord.json` is a blocking project-boundary finding.
* {#s-s0wwp5 <m-sirx20} Project-boundary discovery does not require a child project's `node_modules` directory or a project-local Concord package; global Concord availability and compatibility are checked when the parent validates the child.

## Discovery and ownership

* {#s-6g7x4i <m-6g7x4b} Project path walking excludes every configured child root and every detected nested Git root before returning parent project paths; no child-owned source, spec, test, sidecar, or tag is parsed as a parent artifact.
* {#s-6g7x4j <m-6g7x4b} A detected nested Git root not declared in `child_projects` is excluded from parent indexing and reported as an undeclared project boundary that must be registered or explicitly ignored.
* {#s-6g7x4k <m-6g7x4b} A `.git` directory and a regular `.git` file both identify a nested Git root; a `.git` file is not followed or interpreted as an artifact file.
* {#s-6g7x5k <m-6g7x4b} A configured Git-subproject `.git` file must name an existing Git metadata directory; a missing or invalid gitdir is reported as an uninitialized child checkout and blocks required-child validation.
* {#s-6g7x4n <m-6g7x4b} A child checkout relocation changes its configured relative path only through an explicit configuration update; its `project_id` and artifact identities remain unchanged.
* {#s-4z8c1u <m-9c8e7q} A child project without an accepted module map is treated as one implicit whole-project module during child validation; the missing map alone is not a project-boundary finding.

