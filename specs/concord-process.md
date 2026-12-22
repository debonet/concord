# Concord: the process

Statement ids: complete

## Purpose

What every project that adopts Concord has, declares and does, and how a
project whose specs and tests already exist, in any language, is ported to
Concord where it stands.

## His words

> {#m-x1h6py} USER: "Read CRLF as equivalent to LF throughout Bash parsing, including here-doc closing and escaped continuations."
















## Terms


* {#d-xhw3y4 <arch,m-yy30zw,m-c2gwx4} **Adopting project** — a project whose root
  `AGENTS.md` holds the Concord line, and whose specs, tests and code Concord
  links, whatever languages its tests and code are written in.
* {#d-1q16kc <m-c2gwx4} **Concord line** — the one line in a project's root `AGENTS.md`
  that says the project uses Concord.
* {#d-nlb9g1 <arch,m-yy30zw} **Checker** — the program that reads an adopting
  project's specs, tests and code and reports how Concord's rules are met:
  the `validate` command of the Concord project (Where Concord lives).
* {#d-oao7jg <arch,m-yy30zw} **Language reading** — how the checker reads files of
  one programming language: which comments carry directives, including
  implementation, test-file and hand-check references, which comment
  and literal forms are masked so nothing inside them is read as a
  directive, which files are test files, the test units and the grouping
  units that enclose them with their names and extents, how directive groups
  define source regions by indentation, which owner lines must sit directly
  above a test or grouping unit, where a file's header ends, which
  constructs define a test unit, and how a file is normalised for a content
  hash. A language in which a project writes code but no tests needs only
  the comment, literal and
  normalisation parts.
* {#d-sbz0qe <arch,m-yy30zw} **Porting** — bringing an adopting project whose
  specs and tests were written before it adopted Concord under Concord in
  place: its specs, tests and code stay where they are and in their own
  languages, and gain markers, link lines, owner lines and guidance
  references.

## The rules every adopting project follows

* {#p-vzsvdw >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md,specs/human-checks.md}
  The rules Concord holds an adopting project's files to are those of
  `specs/artifact-model.md`, `specs/artifact-markers.md` and
  `specs/human-checks.md`, in every adopting project as written,
  except where a section of this spec (What varies by project, Language
  readings) replaces a part of them that is AIOS's own or JavaScript's own.
* {#p-uovly3 >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md#line-types} The six line types, their
  markers, placeholders, retyping and the satisfaction of each type.
* {#p-gdbw3z >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md#statement-ids,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md#statement-roots,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md#derived-statements}
  Statement ids, the text hash, test links, implementation links, what each link covers, derived
  owners, completeness, roots and conclusions, and derived statements.
* {#p-34ub8h >modules/module-4a54c738331d3656/specs/concord-core/artifact-model-shared-contracts.md#test-files-and-owner-lines} Owner lines, where
  they sit, and which specs own a test.
* {#p-pdst5e >specs/command-architecture.md,modules/module-df1928771e9f36ba/specs/artifact-remapping.md,modules/module-df1928771e9f36ba/specs/specification-integrity.md} The remap command, its identity migrations, and statement-integrity recovery.
* {#p-kqfd49 >specs/human-checks.md#interactive-checks} Hand checks, their
  verdicts, their status and the worklist page.
* {#p-cjkg4m >s-k4mfcb,s-w2zn7d,s-aw5cvb,g-8luxyf} Guidance: audiences, delivery
  by prompt, guidance references, and which spec holds a guidance line.
* {#p-wmy83x >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md#the-three-way-map,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md#code-references,specs/artifact-model.md#statements-that-describe-a-test} The reverse links from tests and implementation files, the implementation references a test file carries for a statement that describes a test, and the map that checks coverage.
* {#p-ph98jc >s-e287lm,s-3pkw1n,s-b8vvpd,s-xuw25u} What a run with no argument
  reports and what a run with one spec's path, that spec's fence, fails on.

## Which projects use Concord


* {#p-236b47 >s-mo4ncx} `find-conflicts` is a utility command that ranks possible conflicts among specification, motive and guidance claims for review (`specs/conflict-detection/spec-conflicts.md`).
* {#p-tl7w6g >specs/command-architecture.md} Canonical command ownership, retired command behavior, and the compatibility boundary.
* {#m-vuxnnk} USER: "The location of tests should be specified in the concord config. So if you want to put your tests in the root, then add `test_directories : [\"./\"]`; if you want to support explicit listing of files, that would be a separate parameter, e.g. `test_files : [ \"./test.js\", \"foo/check_working.js\" ]`."
* {#p-w3m8kv >specs/command-architecture.md} Public command ownership and the canonical command set.
* {#p-rm0015 >specs/concord-remove.md} The `concord remove` command and its reference-safety contract.
* {#p-v7e4l5 >modules/module-df1928771e9f36ba/specs/agents-sync.md#the-agent-file} `agents-sync` generates the
  supported tools' agent files from the role texts and their metadata.
* {#p-gaewu5 >s-jlo94e,s-ab1xqm,s-jmhct4} **Tool agent files are generated.** The tool-specific renderers and output ordering are specified in `specs/agents-sync.md`.


* {#p-t6j1tx >modules/module-df1928771e9f36ba/specs/agents-sync.md#when-nothing-changed} An up-to-date run of
  `agents-sync` does no work and needs no write access.

## Named cases are retired

* {#p-0ymdef >modules/module-df1928771e9f36ba/specs/concord-hook.md} The hook file, how it runs the gate, and
  how it is installed and checked in an adopting project.

## What varies by project

* {#p-6aedc8 >specs/language-readers/concord-process.md} Moved unchanged to specs/language-readers/concord-process.md.{#p-5c81df >s-bf7qnq} A project whose `concord.json` declares no
  `observations_file` holds no observations, so every observation citation
  in it is dangling.
* {#p-1xpgkz >g-d5i1wu} Motive handling during retroactive adoption follows this guidance.
* {#p-pfvicr >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md#retyping-a-spec} A ported spec's lines
  are typed by the guidance of Retyping a spec, in whatever project they sit.
* {#p-i5ffmn >g-qm3hj7} Every porting batch ends with the assign command and a
  fixer that re-stamps the links the batch left stale, as in AIOS.

## Dependencies

* {#p-at2wkv >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md,specs/human-checks.md}
  The three Concord specs, whose sections this spec cites by name with no
  file.
* {#p-nevd9z >specs/build.md} `specs/build.md`, the build spec of the
  project these specs sit in: its toolchain, its suite and its commands.
