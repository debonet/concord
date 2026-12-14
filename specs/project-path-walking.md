# Project path walking

Statement ids: complete

## Purpose

Discover project files beneath the configured read directories without reading or assembling their contents.

## API

* {#s-u2f7n6 <arch} `fvaWalkProjectPaths(sProjectRoot, vaReadDirectory, vaIgnoredDirectory)` returns unique project-relative paths for regular files discovered recursively below the configured read directories.
* {#s-f6v2q9 <arch} Path walking excludes files beneath the configured ignored directories and does not read file contents, classify artifact types, parse files, or apply sidecar overlays.
* {#s-a9p2v6 <arch} The path list is sorted by normalized project-relative path and contains each discovered path once, including paths reached through overlapping configured read directories.

## Dependencies

* `specs/concord-process.md` defines configured read and ignored directories.
* `specs/project-path-utilities.md` defines project-relative path normalization.
