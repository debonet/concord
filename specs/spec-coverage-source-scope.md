# Specification coverage source scope

Statement ids: complete

## Purpose

Select the project source files whose executable behavior a coverage measurement records.

## API

* {#s-d8q2m5 <arch} `fvaCoverageSourceScope(aProjectConfig)` returns the project-relative source paths included in coverage measurement.

## Observable Behaviour

* {#s-pmq9t1 <arch} The source in scope is every JavaScript source file under
  the project's declared coverage source directories, excluding test files,
  `node_modules` and build output. {#s-29p08w <arch} An extensionless file in scope
  is JavaScript when it is executable and begins with a Node.js shebang.
* {#s-k3nfhj <arch} Bash source files in scope are `.sh` and `.bash` files and
  executable extensionless files with a Bash shebang.
* {#s-q7pnuf <arch} Bash test files and files under ignored directories are excluded
  from Bash source scope.

## Dependencies

* `specs/concord-process.md` defines the project's declared source, test, ignored, and build directories.
* `specs/language-registry.md` defines supported source languages.
