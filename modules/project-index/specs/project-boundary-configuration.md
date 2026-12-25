# Project Boundary Configuration

Statement ids: complete

* {#s-6g7x51 <m-6g7x4b} `concord.json` may contain a stable `project_id` in the form `project-` plus 16 lowercase hexadecimal characters; Concord never derives it from a path, Git remote, module composition, or artifact identity.
* {#s-6g7x52 <m-6g7x4b} A project without child-project boundaries may omit `project_id` for backward compatibility; a project that declares a child boundary must have a valid project id distinct from every registered child's id.
* {#s-6g7x53 <m-6g7x4b} `child_projects` is an optional array of records with `project_id`, project-relative `path`, `kind` (`git-subproject` or `subtree`), and `required` boolean; each path names exactly one child project root.
* {#s-6g7x54 <m-6g7x4b} A `git-subproject` boundary requires the configured child root to contain a `.git` directory or regular `.git` file; a `subtree` boundary is explicit and may omit `.git`.
* {#s-6g7x5c <m-6g7x4b} Child project ids and normalized paths are unique, paths remain inside the parent root, and child roots may not overlap or nest one another.
* {#s-6g7x5d <m-6g7x4b} A configured child root that is missing, is not a directory, has unreadable Git metadata when required, or lacks Concord adoption settings is a blocking project-boundary finding.
* {#s-6g7x5l <m-6g7x4b} A child-project record may include a `module_id` to identify the parent module whose repository backing is that child; when present it must be a valid durable module id and may appear only once among child records.
* {#s-6g7x5s <m-6g7x4b} A child-project record with `module_id` must set `required` to true because the parent accepted module delegates its complete ownership to that child.

