# Project path utilities

Statement ids: complete

## Purpose

Normalize project-relative artifact paths at shared lookup and display boundaries.

## API

* {#s-jughkk <arch} `fsPosix(sPath)` returns the path with POSIX separators used by Concord's project-relative lookup and output.
* {#s-pirwy6 <arch} `fsPathClean(sPath)` returns the normalized project-relative target path used by lookups and query output.

## Dependencies

* `specs/concord-process.md` defines the project root and configured artifact paths.
