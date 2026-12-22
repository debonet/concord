# concord-hook: installing the pre-commit gate

Statement ids: complete


`concord-hook` installs in an adopting project, and checks, the git
pre-commit hook kept under version control that runs `concord validate`.

## API

* {#s-6xvojl <arch} **Forms.** `concord concord-hook install`
  installs the hook and `concord concord-hook check` reports whether it is
  installed, each acting on the adopting project whose root is its working
  directory (`specs/concord-process.md`, Where Concord lives).
  {#s-5r1y67 <arch} Run with no argument, with any other first argument, or with
  any argument after `install` or `check`, it acts on nothing, prints its
  usage line to stderr and exits 2.
  {#s-r6m4c2 <s-jhtp93} If the adopting project's `concord.json` is missing or invalid, `install` and `check` print the settings problem to stderr and exit 2 before performing the hook operation.
* {#s-clll13 <arch} **Git executable selection.** When `CONCORD_GIT` is set to a
  non-empty value, that value selects the Git executable; otherwise, the
  executable named `git` on `PATH` is selected.
  {#s-skhvb3 <arch} **Git invocation.** `install` and `check` invoke the selected
  Git executable for their Git operations, including reading and changing Git
  settings.
  {#s-kkuoob <arch} For a Git operation, Concord passes its argument list unchanged to the selected executable from the work tree root and returns the process exit status and trimmed standard output; a spawn failure throws an error naming that executable.
* {#s-6d5erl <arch} **A work tree's root.** A run whose working directory holds
  no `.git` entry, directory or file, prints to stderr one line saying the
  working directory is not the root of a git work tree and exits 2,
  acting on nothing.

## The hook

* {#s-x1o2mo <arch} **The hook file.** The hook is the file
  `.githooks/pre-commit` at the project root.
* {#s-076271 <m-x6ducn} **The gate line.** A hook file's gate line is
  a whole line exactly `if [ -x bin/concord ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi`.
  {#s-z5huj1 <arch} A hook file holds a gate line only when one whole line exactly
  matches the gate line above.
  {#s-hukhp1 <arch} The hook file `install` writes contains exactly two lines,
  `#!/usr/bin/env bash` and then the gate line, each ending in a newline.
  {#s-4ont40 <arch,m-0wj07d} The hook file `install` writes has mode `0755`.
* {#s-zv69x7 <arch} **Git runs it.** `install` sets the repository's
  `core.hooksPath` to `.githooks` from the work tree's root.

## Installing

* {#s-25zex1 <arch} **Git setting unreadable.** When Git cannot read `core.hooksPath`
  for a reason other than the setting being absent, `install` and `check`
  print one stderr line saying the setting could not be read and exit 1.
  `install` makes no file or Git setting changes and does not run the gate.
  Only Git's missing-setting result is treated as an absent setting.
* {#s-64wie3 <arch} **What it will not replace.** When `core.hooksPath` is
  set to a value other than `.githooks`, `install` prints one stderr line
  naming that value.
* {#s-rporjp <arch} In that case, `install` writes no files, changes no git
  settings and exits 2.
  {#s-eo5i2p <arch} When `core.hooksPath` is unset and Git's default hooks
  directory already holds a file named `pre-commit`, `install` writes no
  files, changes no Git setting and exits 2.
  {#s-s3rnov <arch} In that case, `install` prints to stderr one line naming that
  existing `pre-commit` file;
  {#s-wor0b2 <arch} `install` prints to stderr one line naming the existing
  file, writes nothing, changes no git setting and exits 2 when
  `.githooks/pre-commit` exists and holds no gate line.
  {#s-f79qxz <arch} It makes these checks before it runs the gate.
* {#s-nqgv3l <arch,m-f9xsif} **The gate first.** `install` then runs
  the gate over the project through the `concord` master command with
  `validate`; when the gate exits other than 0, `install` prints
  the gate's stdout, then one line saying the hook was not installed
  because the gate refuses, writes nothing, changes no git setting and
  exits 1, so no project is left with a hook that refuses its next commit
  for an entry older than the hook.
* {#s-mw4xb6 <arch} **What it does.** When the gate exits 0 and
  `.githooks/pre-commit` is absent, `install` creates `.githooks/` if needed
  and writes the hook file there.
  {#s-bir5ui <arch} When the gate exits 0 and `.githooks/pre-commit` already holds
  a gate line, `install` preserves its contents.
  {#s-20ftne <arch} When a successful install leaves `.githooks/pre-commit`
  non-executable, `install` sets its mode to `0755`.
  {#s-o7pmn6 <arch} A successful install prints one line per change:
  `wrote .githooks/pre-commit`, `made .githooks/pre-commit executable` or
  `set core.hooksPath .githooks`; when it changes nothing, it prints only
  `already installed`; in either case it exits 0.
* {#s-7fg356 <arch} **It commits nothing.** `install` never stages or commits a
  file; the project commits the hook file as it commits any other.

## Checking

* {#s-wkkgpn <arch} **check.** `check` writes nothing, changes no git setting and
  does not run the gate. {#s-6665sv <arch} It prints `installed` and exits 0 when
  `core.hooksPath` is `.githooks` and `.githooks/pre-commit` exists, is
  executable and holds a gate line; {#s-wgkldv <arch} otherwise it prints to
  stderr one line for each of those conditions that fails, naming it, and
  exits 1.


* {#p-00n7bt >modules/module-df1928771e9f36ba/project-index/specs/concord-core/concord-process.md#what-stops-a-commit} The gate: which
  entries refuse a commit, its output and its exit codes.
* {#p-68ddr1 >modules/module-df1928771e9f36ba/specs/concord-core/concord-process.md#the-settings-file} A missing or bad
  `concord.json` ends a run as it ends any command that acts on a project.

## Error Handling

* {#s-l366c3 <arch} Errors reach the caller as the exit codes and stderr lines above: 2 for a
usage error, a refused install or a missing work tree, 1 for a gate that
refuses or a hook that is not installed.
