# Project Path Walking

Statement ids: complete

* {#s-u2f7n6 <arch} `fvaWalkProjectPaths(sProjectRoot, vaReadDirectory, vaIgnoredDirectory)` returns unique project-relative paths for regular files discovered recursively below the configured read directories.
* {#s-f6v2q9 <arch} Path walking excludes files beneath the configured ignored directories and does not read file contents, classify artifact types, parse files, or apply sidecar overlays.
* {#s-a9p2v6 <arch} The path list is sorted by normalized project-relative path and contains each discovered path once, including paths reached through overlapping configured read directories.
* {#s-6g7x55 <m-6g7x4b} Path walking excludes configured child-project roots and detected nested Git roots before returning parent paths, so child-owned files, `.git` markers, source, tests, specs, and sidecars never enter the parent index.
* {#s-6g7x56 <m-6g7x4b} A nested Git root that is not configured as a child is excluded and reported as an undeclared project boundary rather than indexed as parent content.

## Dependencies

* `specs/concord-process.md` defines configured read and ignored directories.
* `specs/project-path-utilities.md` defines project-relative path normalization.
