# Spec Coverage Source Scope

Statement ids: complete

{#s-29p08w <arch} An extensionless file in scope
  is JavaScript when it is executable and begins with a Node.js shebang.
* {#s-d8q2m5 <arch} `fvaCoverageSourceScope(aProjectConfig)` returns the project-relative source paths included in coverage measurement.

## Observable Behaviour

* {#s-pmq9t1 <arch} The source in scope is every JavaScript source file under
  the project's declared coverage source directories, excluding test files,
  `node_modules` and build output. {#s-q7pnuf <arch} Bash test files and files under ignored directories are excluded
  from Bash source scope.
* {#s-qx8v2s <m-qx8v2p} Python source scope includes `.py` files beneath the project's declared coverage source directories, excluding Python test files, ignored directories and build output.
* {#s-7mylkq <arch} When a source file is reachable under more than one path
  because a directory is a symbolic link, coverage measures the real
  project-relative source path once and does not report the alias as a second
  unexecuted source file.
* {#s-g4m2qd <arch} For every supported source language, coverage excludes files beneath directories named in the project's `ignored_directories` setting, at any depth.
* {#s-jhyvxq <arch} `coverage.excluded_source_files` names exact project-relative files that remain indexed and validated but are omitted from runtime coverage; coverage reports list each configured exclusion, and an exclusion never suppresses structural link or module checks.

## Dependencies

* `specs/concord-process.md` defines the project's declared source, test, ignored, and build directories.
* `specs/language-registry.md` defines supported source languages.

* {#s-1cabsl <m-84wkyp} A Bash coverage run executes each discovered test script with
  Bash execution tracing enabled and attributes every traced source line in
  the declared source scope to that script's test unit. It records failing
  scripts as failed tests and continues through the remaining scripts.
* {#s-qqyciz <arch} Bash coverage includes each Bash command line in the source
  scope, including command lines that no test executes, so the report can show
  unexecuted Bash code. Lines that contain only comments, blank space, or shell
  syntax with no command are not executable lines.
