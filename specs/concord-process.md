# Concord: the process

Statement ids: complete

## Purpose

What every project that adopts Concord has, declares and does, and how a
project whose specs and tests already exist, in any language, is ported to
Concord where it stands.

## His words

> {#m-x1h6py} USER: "Read CRLF as equivalent to LF throughout Bash parsing, including here-doc closing and escaped continuations."
















## Terms


* {#d-xhw3y4 <arch,m-yy30zw@60906a5,m-c2gwx4@a84e9f9} **Adopting project** — a project whose root
  `AGENTS.md` holds the Concord line, and whose specs, tests and code Concord
  links, whatever languages its tests and code are written in.
* {#d-1q16kc <m-c2gwx4@a84e9f9} **Concord line** — the one line in a project's root `AGENTS.md`
  that says the project uses Concord.
* {#d-nlb9g1 <arch,m-yy30zw@60906a5} **Checker** — the program that reads an adopting
  project's specs, tests and code and reports how Concord's rules are met:
  the `validate` command of the Concord project (Where Concord lives).
* {#d-oao7jg <arch,m-yy30zw@60906a5} **Language reading** — how the checker reads files of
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
* {#d-sbz0qe <arch,m-yy30zw@60906a5} **Porting** — bringing an adopting project whose
  specs and tests were written before it adopted Concord under Concord in
  place: its specs, tests and code stay where they are and in their own
  languages, and gain markers, link lines, owner lines and guidance
  references.

## The rules every adopting project follows

* {#p-vzsvdw >specs/spec-map.md,specs/spec-map-line-types.md,specs/spec-map-interactive.md}
  The rules Concord holds an adopting project's files to are those of
  `specs/spec-map.md`, `specs/spec-map-line-types.md` and
  `specs/spec-map-interactive.md`, in every adopting project as written,
  except where a section of this spec (What varies by project, Language
  readings) replaces a part of them that is AIOS's own or JavaScript's own.
* {#p-uovly3 >specs/spec-map-line-types.md#line-types} The six line types, their
  markers, placeholders, retyping and the satisfaction of each type.
* {#p-gdbw3z >specs/spec-map.md#statement-ids,specs/spec-map.md#statement-roots,specs/spec-map.md#derived-statements}
  Statement ids, the text hash, test links, implementation links, what each link covers, derived
  owners, completeness, roots and conclusions, and derived statements.
* {#p-34ub8h >specs/spec-map.md#test-files-and-owner-lines} Owner lines, where
  they sit, and which specs own a test.
* {#p-pdst5e >s-i63o6a,s-2deigh,s-jhjrqa,s-m69cme} The assign command, which
  with the split form (`--split-parts`) is the only writer of ids and
  stamps, and how it mints a fresh id.
* {#p-kqfd49 >specs/spec-map-interactive.md#interactive-checks} Hand checks, their
  verdicts, their status and the worklist page.
* {#p-cjkg4m >s-k4mfcb,s-w2zn7d,s-aw5cvb,g-8luxyf} Guidance: audiences, delivery
  by prompt, guidance references, and which spec holds a guidance line.
* {#p-wmy83x >specs/spec-map.md#the-three-way-map,specs/spec-map-line-types.md#code-references,specs/spec-map.md#statements-that-describe-a-test} The reverse links from tests and implementation files, the implementation references a test file carries for a statement that describes a test, and the map that checks coverage.
* {#p-ph98jc >s-e287lm,s-3pkw1n,s-b8vvpd,s-xuw25u} What a run with no argument
  reports and what a run with one spec's path, that spec's fence, fails on.

## Which projects use Concord


* {#s-ppyrc4 <arch,m-la578k@404c7f8} **Legacy adoption lines.** `concord init`
  recognizes as legacy markers a standalone line of the former adoption form
  `Read @<path>/AGENTS.md before any other work; this project uses ConcordSTC.`
  and the former opt-out line `This project does not use ConcordSTC.`. When
  either is the only adoption marker, `init` replaces it with the current
  adoption line. A file containing multiple adoption markers or a hand-written
  marker is reported as conflicting and left unchanged.
* {#s-idlwf3 <arch,m-la578k@404c7f8} **Name migration command.** `concord migrate`,
  run from a project root without arguments, replaces one recognized legacy
  adoption line with the canonical adoption line using the installed package's
  current `AGENTS.md` path, or replaces the exact legacy opt-out line with the
  canonical opt-out line. It changes only that standalone line in the root
  `AGENTS.md`; it preserves all other bytes and line endings. If multiple
  markers occur, a legacy marker appears together with a canonical marker, or
  adoption and opt-out markers conflict, the command makes no change, reports
  the conflict and exits nonzero. If there is no `AGENTS.md` or no legacy
  marker, it makes no change and exits 0. A successful migration is
  idempotent. Arguments print usage to standard error and exit 2.


## Where Concord lives

* {#s-4pq89a <m-u4pusr@2be69ad,m-f9xsif@e917ff9} **Utility commands.** Concord's utility implementations live under `~/@concord/bin`; agents and project build targets invoke them through the `concord` master command.
* {#s-y7klju <m-2794qp@4644928,m-u4pusr@2be69ad} `agents-sync`, `concord-hook`, `query`, `diagnostics`, `migrate` and `spec-coverage` are utility commands.
* {#s-c3vnno <m-n38bsc@ee1a8cb} `get` and `find` are utility commands for retrieving the content and source location of a Concord tag.
* {#s-mo4ncx <arch} `find-conflicts` is a utility command that ranks possible conflicts among specification, motive and guidance claims for review (`specs/spec-conflicts.md`).
* {#s-kjlp5v <m-fs0ztp@06ec497} `review-content` is a utility command that queues agent review of specification-statement granularity and motive self-containment (`specs/content-review.md`).
* {#s-hp433f <m-yzk3ge@48080f7} `context` is a utility command that builds a role-specific, budgeted context pack from the project's Concord graph (`specs/context.md`).
* {#s-48tk0i <m-r665b1@2823062} `tree` is a utility command that creates a self-contained HTML browser for the project's Concord relationship graph (`specs/concord-tree.md`).
* {#s-qwhv92 <arch} `link-refine` remains a compatibility alias for `migrate link-refine` (`specs/link-refinement.md`).
* {#s-4ebxr3 <arch,m-1qg3ua@35f282e} `test-refine` remains a compatibility alias for `migrate test-refine` (`specs/test-refinement.md`).
* {#s-we8aly <m-97esna@265db3e} `validate` is the canonical whole-project checker and commit gate.
* {#s-1ev5ab <m-97esna@265db3e} The version-controlled hook runs `concord validate` with no flags.
* {#s-x77vur <m-97esna@265db3e} `validate` requires every Concord reference to resolve and be current, every implementation region to have at least one specific stable test-unit link, and every code relationship to use source-region scope.
* {#s-5d2kk8 <m-97esna@265db3e} `validate --allow-file-wide` permits otherwise valid file-wide code relationships while checking the rest of the project under the same rules.
* {#s-fculuf <arch} A project may declare exact source-file paths in `file_wide_relationship_exceptions` when otherwise valid file-wide links are unavoidable for a static artifact; `validate` does not refuse file-wide relationships from those paths, but diagnostics continues to report them.
* {#s-mlemao <m-97esna@265db3e} `validate --allow-uncovered-code` permits implementation regions without a specific test-unit link while checking all other validation rules; combining it with `--allow-file-wide` is valid.
* {#s-70oy5k <m-97esna@265db3e} A validation error for a file-wide relationship names its source and directs the agent to `concord migrate link-refine --next`; an implementation region with no test-unit link directs the agent to `concord migrate test-refine --next`.
* {#s-2srfew <m-97esna@265db3e,m-xaxdow@2c52697} `remap` is the canonical command for assigning missing semantic ids and refreshing ids, stamps and resolvable references; its behavior is the former `spec-map --assign` behavior.
* {#s-ws11ii <m-97esna@265db3e} `clean` is the canonical command for clearing only the current project's persistent Concord parsing cache; its behavior is the former `spec-map --clear-cache` behavior.
* {#s-konb0m <m-97esna@265db3e} The former `spec-map` report and query forms remain available for diagnostic mapping.
* {#s-0ack85 <m-97esna@265db3e,m-xaxdow@2c52697} The deprecated `reamp` compatibility command prints a warning directing callers to `remap`.
* {#s-ep4f5k <m-97esna@265db3e} The public `clean` command accepts no arguments.
* {#s-nl7dsj <m-97esna@265db3e} `clean` removes only the current project's Concord parsing cache and reports success even when no cache exists.
* {#s-yk5sse <m-39ylta@b0e861b} The public command for conflict detection is `find-conflicts`; Concord does not expose a `spec-conflicts` command.
* {#s-dsbbn8 <m-97esna@265db3e} `diagnostics` is the canonical command for the project-wide relationship and checker report; `validate` is the canonical validation and gate command.
* {#s-p0iqya <m-97esna@265db3e} `query` is the canonical entry point for targeted map lookups.
* {#s-9xh4or <m-97esna@265db3e} The `--guidance` lookup is available through `query`.
* {#s-yajaf7 <m-97esna@265db3e} Interactive-check actions are available through `query`.
* {#s-j0dluj <m-n38bsc@ee1a8cb} `concord get <tag>` prints the full content covered by exactly one Concord tag, without the marker syntax; for an implementation tag or stable `#ut-` or `#it-` tag, it prints the source text owned by that region or test unit. During migration, a uniquely resolving legacy `#t-` tag remains retrievable with its test-unit source text.
* {#s-esg32h <m-n38bsc@ee1a8cb} `concord find <tag>` prints exactly one project-relative source range as `<path>:L<start>-L<end>`, with inclusive line numbers; for an implementation tag or stable `#ut-` or `#it-` tag, the range is the source region or test unit identified by that tag. During migration, a uniquely resolving legacy `#t-` tag remains locatable.
* {#s-20r89c <m-msemdh@f4d3b9f} `concord get #im-<id>` returns the implementation group's owned source text, and `concord find #im-<id>` returns its current source range. The persistent ID resolves independently of the group's path and line range; before migration, the compatibility location-derived ID remains resolvable until its marker is materialized.
* {#s-cggnr4 <m-n38bsc@ee1a8cb} `get` and `find` accept an id with or without its leading `#`; an unknown or ambiguous id prints a diagnostic to standard error, writes nothing to standard output and exits nonzero, while invalid arguments print usage to standard error and exit 2.
* {#s-ns244i <m-n38bsc@ee1a8cb} `get` and `find` use a persistent tag index rather than building the full Concord relationship report for each request; the index maps each tag to its content and source range.
* {#s-21k5g0 <m-n38bsc@ee1a8cb} Before returning a result, `get` and `find` compare each indexed source file's recorded size and modification time with its current values; when a file changed, they reread and re-index that file only, update its tag entries, then resolve the requested tag against the refreshed index.
* {#s-dbjmdg <m-n38bsc@ee1a8cb} Repeated `get` and `find` requests against unchanged files reuse their indexed content and locations without reparsing those files; `concord clean` removes this index together with the other Concord cache data.
* {#s-lv9sfv <m-q5zmcy@ccaac94,m-cujp57@bdb49fb} `concord query --supersession <m-id>` traces a recorded motive supersession chain and names its current terminal motive (`specs/spec-map.md`, Motive supersession query).
* {#s-6171kw <m-97esna@265db3e} `migrate` owns migration operations: with no subcommand it updates a legacy adoption marker; `migrate --split-parts` converts legacy part lists; `migrate link-refine ...`, `migrate test-refine ...` and `migrate link-propose ...` run link migration or refinement. The former direct utility commands and `spec-map --split-parts` remain compatibility aliases.
* {#s-futppm <m-97esna@265db3e} Interactive-check listing, verdict recording and worklist creation remain under `query`; they track ongoing manual verification and are not project migrations.
* {#s-vl53fd <m-3xe0af@a486502} `diagnostics` accepts no arguments for the complete project-wide relationship and checker report, or one spec path for that spec's report; it does not accept query, migration or gate options.
* {#p-tl7w6g >specs/spec-map-programs.md} Former `spec-map` option ownership, retired behavior, and compatibility period.
* {#s-t99cvq <arch,m-f9xsif@e917ff9} **npm package.** Publish Concord as the public npm package
  `@debonet/concord`, installable globally with `npm install --global
  @debonet/concord`.
* {#s-ssquhw <arch,m-f9xsif@e917ff9} **Master command.** Expose one npm executable, `concord`.
  Invoke every Concord utility through it as `concord <utility> <arguments>`;
  for example, `concord validate`, `concord diagnostics`, `concord spec-coverage --report`,
  `concord agents-sync` and `concord concord-hook install`. The utility
  command and its arguments retain the behavior specified for the underlying
  command.
* {#s-39o0xv <arch,m-f9xsif@e917ff9} **Master command usage.** With no arguments or `--help`,
  `concord` prints its usage and exits 0. With an unknown utility, it prints
  its usage to standard error and exits 2. For a known utility, it passes all
  remaining arguments in order, preserves the working directory and standard
  streams, and exits with that utility's status.
* {#s-ct2say <arch} `concord migrate --help` prints the migration usage line to stdout
  and exits 0 without dispatching a utility.
* {#s-bj7aw1 <arch} `concord query --help` prints the query usage line to stdout and exits 0
  without running a query.
* {#s-z1scq2 <m-n38bsc@ee1a8cb} `concord get --help` and `concord find --help` each print that command's usage to standard output and exit 0 without reading the project index.
* {#s-682lab <m-iuiuhc@edc1736} `concord get` and `concord find` each accept one or more tag ids as positional arguments and return one result for each argument in the same order.
* {#s-vgzlxu <m-iuiuhc@edc1736} Each `get` result begins with a line containing the canonical `#<id>`, followed by that tag's content and a blank separator; each `find` result is one line containing `#<id> <path>:L<start>-L<end>`.
* {#s-eqmhoh <m-iuiuhc@edc1736} If any requested id is unknown or ambiguous, `get` and `find` write diagnostics for the invalid ids to standard error, write no results to standard output and exit nonzero.
* {#s-ualukl <arch,m-f9xsif@e917ff9,m-31dbd9@63bdd97} **Project initialization.** `concord init` accepts no arguments and runs from a project root directory.
* {#s-c5mcfp <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` exits 0 when setup and hook installation succeed.
* {#s-j1atba <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` exits 1 when a conflict prevents a safe write.
* {#s-agm5l1 <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` exits 1 when the validation gate or hook installation needs attention.
* {#s-oezcv3 <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` exits 2 when it receives arguments.
* {#s-d4se09 <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` exits 2 when the working directory is not an adopting project's root directory.
* {#s-gss39b <m-f9xsif@e917ff9,m-31dbd9@63bdd97} `concord init` reports each change it makes and any remaining setup work.
* {#s-6uzdfj <m-sqqer8@9785252} Every project initialized by Concord contains the following verbatim default motive: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”
* {#s-1hu0gu <m-go6er4@5a2b4f3} Every project initialized by Concord contains the following verbatim default motive: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”
* {#s-k92rq5 <m-h3lqp9@a849a70} Every project initialized by Concord contains the following verbatim default motive: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”
* {#s-pczzx1 <arch} On every successful `concord init`, Concord installs each packaged default-motive file that is missing from the adopting project's `intent/concord-defaults/` directory, including when initialization is rerun on an existing project. Identical installed files are left unchanged, so the operation is idempotent and later Concord releases can add defaults as new files.
* {#s-rrvq5v <arch} When an adopting project's indexed intent directories do not include `intent/`, `concord init` adds `intent/` without removing or replacing any existing intent-directory entry, so installed defaults are indexed.
* {#s-etl4ia <arch} If a packaged default-motive file's destination already exists with different content, `concord init` leaves it untouched and reports the conflicting path.
* {#s-8q5icb <arch} A packaged default-motive file conflict makes `concord init` return nonzero.
* {#s-90qfgf <arch} A packaged default-motive file conflict prevents `concord init` from installing the commit hook.
* {#s-5ejslv <arch} When a packaged default-motive file conflicts with existing content, `concord init` does not invoke hook installation.
* {#s-o368e8 <arch} When a packaged default-motive file conflicts with existing content, `concord init` does not create or modify `concord.json`.
* {#s-qfk1yl <m-31dbd9@63bdd97} **Generated settings.** When `concord.json` is absent, `concord init` writes a valid settings file using the project name from `package.json` or the root directory name, the selected test location in both `test_directories` and the generated suite's `directories` (preferring an existing `test` directory, then `tests`; otherwise creating `test/` when that path is unoccupied, or using `.` when it is occupied by a non-directory), the languages it finds among configured language readers (defaulting to `javascript` when it finds none), the project root as the read directory, and standard ignored directories. It does not replace an existing settings file with these defaults.
* {#m-vuxnnk} USER: "The location of tests should be specified in the concord config. So if you want to put your tests in the root, then add `test_directories : [\"./\"]`; if you want to support explicit listing of files, that would be a separate parameter, e.g. `test_files : [ \"./test.js\", \"foo/check_working.js\" ]`."
* {#s-f8wslg <m-vuxnnk@533d94c} **Test directories.** `test_directories` is an optional non-empty array of project-relative directories.
* {#s-ucd6ya <m-vuxnnk@533d94c} When `test_directories` is present, Concord uses its entries instead of suite `directories` to discover test files; when it is absent, suite directories are used.
* {#s-4e02kl <m-vuxnnk@533d94c} The path values `.` and `./` in `test_directories` denote the project root.
* {#s-tlwlzr <m-vuxnnk@533d94c} A file in a test discovery directory is discovered when its configured language reading recognizes it as a test file.
* {#s-wm74ag <m-vuxnnk@533d94c} **Explicit test files.** `test_files` is an optional array, possibly empty, of exact project-relative paths.
* {#s-5c8nup <m-vuxnnk@533d94c} Each file named by `test_files` is read as a test file even when its location or name does not meet the configured language reading's normal test-file discovery rules.
* {#s-emy98y <m-vuxnnk@533d94c} The configured language reading determines the test units within each file named by `test_files`.
* {#s-76vj6d <m-vuxnnk@533d94c} A file named by both `test_files` and a test directory is read once.
* {#s-hm6w7v <arch} If a listed test directory does not exist, or a listed test file is not a regular file in a configured language, the settings are invalid and the command names the path in its error.
* {#s-jkgs4z <m-oxym3o@90bf233} When `concord init` creates `concord.json`, it declares `intent_directories: ["intent"]` and creates the `intent/` directory; when settings already exist, it preserves their intent-directory declaration.
* {#s-uimvpd <arch} When `concord init` finds Bash test scripts and Bash source files and the project has no coverage declaration, it adds a Bash coverage declaration.
* {#s-k278ub <arch} A generated Bash coverage declaration has one Bash coverage run for each configured suite directory containing a Bash test.
* {#s-cct5nz <arch} A generated Bash coverage declaration names the source directories containing the discovered Bash implementation files.
* {#s-fm77yc <arch} Adding a Bash coverage declaration preserves all existing settings.
* {#s-hbihgz <arch} When `concord init` adds an inferred Bash coverage declaration to an existing `concord.json`, it reports `added Bash coverage declaration to concord.json`.
* {#s-s3xpz5 <m-31dbd9@63bdd97} **Build commands.** `concord init` adds `validate` and `spec-coverage` commands to `package.json` when it is the project's build file, or adds equivalent targets to a new `Makefile` when no supported build file exists. It preserves unrelated fields and commands, and never replaces an existing command that does not already invoke the matching Concord utility; it reports that conflict and exits 1.
* {#s-3kekog <arch} When deciding whether an existing build command invokes Concord, `concord init` counts only a command that shell execution can run; text in a shell comment, quoted string or here-document does not count.
* {#s-6r8ua1 <m-31dbd9@63bdd97} Before installing the commit hook, `concord init` establishes the integrity baseline for the project's active specification statements using the normal `concord remap` behavior; existing integrity records are preserved and remap's refusal to replace a recorded hash still applies.
* {#s-q4m1x7 <s-6r8ua1} When no active specification statements exist, initialization establishes an empty integrity baseline so the validation gate can run.
* {#s-vd8n2c <s-6r8ua1} If remap cannot establish the integrity baseline, `concord init` reports the remap failure, exits 1, and does not attempt hook installation.
* {#s-tyykqo <m-31dbd9@63bdd97} **Adoption line.** `concord init` writes the canonical standalone Concord adoption line to the root `AGENTS.md`, creating the file if needed.
* {#s-ael0sz <m-31dbd9@63bdd97} After writing valid project settings and build commands, `concord init` invokes `concord concord-hook install`.
* {#s-34k0c2 <m-31dbd9@63bdd97} If hook installation refuses because the validation gate fails, `concord init` leaves the hook uninstalled.
* {#s-rb92h1 <m-31dbd9@63bdd97} If hook installation refuses because the validation gate fails, `concord init` reports the gate output as an error.
* {#s-n5ue8s <arch,m-f9xsif@e917ff9} Keep each utility implementation under `~/@concord/bin`;
  the `concord` command dispatches to those utilities. `validate` takes its
  strict-policy flags; `remap` takes the id-assignment forms formerly given to
  `spec-map --assign`; `reamp` remains a deprecated alias for `remap`; `clean` clears the cache; `query` takes the map query,
  guidance and interactive-check forms; and `migrate` dispatches adoption,
  split-parts, link-propose and link/test-refine operations.
  `spec-coverage` takes every
  argument form `specs/spec-coverage.md` gives after `concord spec-coverage`.
  Any utility Concord adds is invoked as another `concord <utility>` command.
  `get` and `find` are master-command utilities and appear in normal command
  help.
* {#s-zu8917 <m-koxhf0@d200081} `concord modularize` finds static module-boundary recommendations, `concord modularize --next` returns one for review, and `concord modularize --mark` records its disposition (`specs/modularization.md`).
* {#p-v7e4l5 >specs/agents-sync.md#the-agent-file} `agents-sync` generates the
  supported tools' agent files from the role texts and their metadata.
* {#s-92u5vq <arch,m-u4pusr@2be69ad} **Run from the project root.** Every Concord command but
  `agents-sync` acts on the adopting project whose root is its working directory.
* {#s-jrmhcf <arch,m-u4pusr@2be69ad} Concord resolves project paths relative to the adopting project's root.
* {#s-l2jw03 <arch,m-u4pusr@2be69ad} Concord reports project paths relative to the adopting project's root.
* {#s-esozkg <arch,m-u4pusr@2be69ad} `concord init` initializes the project rooted at its working directory.
* {#s-jhtp93 <arch,m-u4pusr@2be69ad} **One settings file.** An adopting project's declared
  values (What a project declares) are in one file, `concord.json` at its
  root.
* {#s-dy2oqn <arch,m-u4pusr@2be69ad} Every Concord command reads the adopting project's root `concord.json`.
* {#s-2fs4an <arch} A command that acts on a project, run where no
  `concord.json` is found, prints a line naming the missing file to stderr.
* {#s-7qhptx <arch} The command exits 2 before performing its project operation when no `concord.json` is found.
* {#s-j8ahje <arch,m-u4pusr@2be69ad,m-ith31r@c21f155} **Nothing resolves across projects.** A pointer target, a
  root, a test link, an implementation reference, a test-file reference,
  a hand-check reference and a guidance reference resolve only within the
  project whose files hold them. A project-collection target only discovers
  child spec paths; it does not resolve their markers or merge their maps,
  and each child project is checked from its own root. An adopting project
  cites a rule of Concord's in prose, by its path
  under `~/@concord/specs`, and a line of an adopting project whose rule is
  Concord's own lives in Concord's specs.

## Changing Concord




## Agent instructions



* {#p-gaewu5 >s-jlo94e,s-ab1xqm,s-jmhct4} **Tool agent files are generated.** The tool-specific renderers and output ordering are specified in `specs/agents-sync.md`.


* {#p-t6j1tx >specs/agents-sync.md#when-nothing-changed} An up-to-date run of
  `agents-sync` does no work and needs no write access.

## Named cases are retired

* {#s-mrxt8t <m-f75zwe@2a13a42} **No named cases.** No spec of an adopting project lists
  required test names, under a `## Required cases` heading or after a
  `REQUIRED —` mark; every property a test must hold is a coded statement,
  and a test shows what it proves only by its link lines.
* {#s-62b8ec <m-f75zwe@2a13a42,m-1irlik@971e186} **Names carry nothing.** The checker reads no case id
  and no proof meaning in a test's name: it reports no id as untested and
  no test name as an orphan, in a test file of any language. A test's proof
  links come from the resolving `@proves` groups whose source regions overlap it.

## Guarding a proof


## Linking an absence


## What stops a commit

* {#s-nw4u9n <m-b2shvm@ff5b09c} **A stale citation anywhere.** A commit of an adopting
  project is refused while any link line in any of its tests records a hash
  that differs from the current text hash of the statement it cites.
* {#s-ewt3rr <m-5cyvk4@ea2082e,m-b2shvm@ff5b09c} A guidance reference whose recorded statement hash differs from the current text hash refuses the commit.
* {#s-irfhbh <m-b2shvm@ff5b09c} A stamped root reference whose recorded statement hash differs from the current text hash refuses the commit.
* {#s-iml1z7 <m-b2shvm@ff5b09c} A link line naming a statement id that no spec in the project holds refuses the commit.
* {#s-dohidn <m-5cyvk4@ea2082e,m-b2shvm@ff5b09c} A guidance reference naming a statement id that no spec in the project holds refuses the commit.
* {#s-w8oal2 <m-b2shvm@ff5b09c} A root reference naming an id that no spec in the project holds refuses the commit.
* {#s-sd2ek1 <arch,m-6pxcni@29fc8b1} A malformed, unresolved or stale `@implements` reference refuses the commit.
* {#s-lnueks <arch,m-6pxcni@29fc8b1} A malformed, unresolved or stale `@tested-by` reference refuses the commit.
* {#s-h8nkcp <arch,m-6pxcni@29fc8b1} A malformed, unresolved or stale `@checks` reference refuses the commit.
* {#s-oivfjt <arch,m-6pxcni@29fc8b1} A statement with no implementation link refuses the commit when its spec is complete, unless it carries the `not-yet-implemented` flag.
* {#s-ydk97y <arch,m-6pxcni@29fc8b1} An implementation region with no unit-test link refuses the commit when it implements a statement in a complete spec.
* {#s-ol2dmr <arch,m-r3llz8@7fee9b6} An interactive check with no resolving `@checks` reference refuses the commit.
* {#s-t8un02 <arch,m-ulzcp5@41ae8af,m-tpuy30@018a42c} A pointer target outside the spec set refuses the commit unless it is a valid project-collection target (`specs/spec-map-line-types.md`, Pointers); a malformed collection target refuses the commit as any malformed pointer target does.
* {#s-1u8bef <m-b2shvm@ff5b09c} **Everything else reports.** Every other entry of the
  checker's whole-tree report leaves a commit allowed.
* {#s-ofpack <m-97esna@265db3e} **The canonical gate.** `concord validate` is the commit gate. It runs the whole-project checker and refuses the commit when any ordinary refusing entry or any strict validation entry remains.
* {#s-2bfaga <m-musv03@8521dd6} `concord validate` prints a non-blocking completeness summary immediately before its final `Gate:` line. The summary reports whole-project counts of incomplete specification files under `spec_directories`, placeholder statement ids, statements without test proof, statements without implementation evidence, and implementation regions without a specific test-unit link; it excludes documents under `intent_directories` and `guidance_directories` from the incomplete-specification count, includes findings from incomplete specifications, counts placeholders separately from missing test and implementation evidence, and excludes intentionally `not-yet-implemented` statements from the missing-implementation count.
* {#s-bpou6q <m-musv03@8521dd6} The completeness summary never changes the validation exit code. `Gate: pass` means only that no blocking findings remain; it does not claim that every specification is complete or fully evidenced. The final `Gate:` line remains the command's last output line and reports the blocking result and, on refusal, its entry count.
* {#s-dawgi9 <m-97esna@265db3e} `concord validate` refuses every reported file-wide code relationship by default and refuses every implementation region without a resolving specific test-unit link by default; `--allow-file-wide` and `--allow-uncovered-code` independently disable those two additional refusals.
* {#s-a6m648 <arch,m-itacmk@d52f8ab} `concord validate` refuses every implementation region of a complete specification that has an explicit `#it-` integration-test link but no resolving `#ut-` unit-test link; `--allow-uncovered-code` permits this missing-unit-test finding without disabling other validation. Existing regions linked only to unresolved legacy `#t-` test units do not have current unit-test evidence.
* {#s-3jeh04 <arch,m-itacmk@d52f8ab} `concord validate` refuses every `#ut-` unit test that does not identify exactly one implementation region in exactly one inferred module. It permits `#it-` integration tests to link to multiple implementation regions and modules, while reporting their cross-module span separately from unit-test coverage.
* {#s-v7eqhv <m-itacmk@d52f8ab} `concord diagnostics` reports the counts of `#ut-` unit tests, `#it-` integration tests, and unresolved legacy `#t-` test units, plus integration test units spanning more than one inferred module.
* {#s-2ll81p <m-97esna@265db3e} `concord validate --allow-file-wide --allow-uncovered-code` still checks all references, ids, hashes, required implementation links, and all other ordinary gate conditions.
* {#s-91be28 <m-97esna@265db3e} A validation failure prints each refusing entry and exits 1; entries for file-wide links direct the agent to `concord migrate link-refine --next`, and uncovered implementation regions direct it to `concord migrate test-refine --next`.
* {#s-t5e8r6 <m-97esna@265db3e} `concord validate` refuses each checker entry in its global refusal registry and each finding selected by validation-specific policies; the deprecated `spec-map --gate` alias runs this same full gate.
* {#s-5558fm <m-97esna@265db3e} A check scoped to one complete specification refuses entries selected by that specification's fence rules; an entry in those rules does not thereby become a global refusal for incomplete-spec checks.
* {#s-qvdtqg <arch} **Guard lines refuse as links do.** An entry of (8) for a
  guard line (`specs/spec-map.md`, Guard lines) naming an id no marker
  holds refuses a commit as the same entry for a link line does, and a
  stale guard line, an entry of (9), refuses as every entry of (9) does;
  an entry of (30) never refuses.
* {#s-880seq <arch} **Inclusions refuse as root references do.** An entry of
  (13) for an inclusion (`specs/spec-map.md`, Derived statements) naming
  an id no marker holds refuses a commit as the same entry for a root
  list's reference does.
* {#s-tlkzzq <s-1u8bef,m-2794qp@4644928} **Only those.** An entry not named in The
  refusing entries, of any list, never changes the gate's exit code and is
  not printed by it.
* {#s-eltyao <arch,m-2794qp@4644928} **What the gate reads.** `concord validate`, including its deprecated `spec-map --gate` compatibility form, reads the files a run with no argument reads, as they stand on disk when it runs, not the content staged for the commit, and writes nothing.
* {#s-rkd937 <arch,m-2794qp@4644928} **The gate's output.** `concord validate` prints to stdout each refusing entry once, as one line opening with the entry's list number in parentheses and a space, then the entry as its list names it, the lines ordered by list number, then by file or spec path, then by line number. {#s-u88ict <arch,m-2794qp@4644928} When the gate exits 1, its last line on stdout is `Gate: refused, <n> entries`, where `<n>` is the number of refusal-entry lines above it.
* {#s-217nn4 <arch,m-2794qp@4644928} When the gate exits 0, its only line on stdout is `Gate: pass`.
* {#s-uffk6s <arch,m-2794qp@4644928} **Nothing beside it.** `concord validate` accepts only its documented validation options. The deprecated `spec-map --gate` form accepts no additional arguments and runs the same full validation policy; malformed combinations print usage to stderr and exit 2.
* {#p-0ymdef >specs/concord-hook.md} The hook file, how it runs the gate, and
  how it is installed and checked in an adopting project.

## What varies by project

* {#s-rapf8f <arch,m-yy30zw@60906a5} **One hash, one id form.** Every checker computes a
  line's hash as The text hash gives it and mints ids as Assigning ids gives
  it, so a hash recorded in one adopting project means what it means in
  every other, and one set of fixture cases checks every checker.
* {#s-n7ky2n <arch,m-yy30zw@60906a5,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} **A project's spec directories.** In every
  adopting project, its own specs are the `.md` files at any depth under the
  project-root directories matched by its `spec_directories` setting, which
  defaults to `["specs"]`, excluding files beneath a descendant project root
  that has its own `concord.json`. A project may declare several local spec
  roots; its owner paths, pointer targets and spec paths stay relative to that
  project's root. Independently configured child projects remain separate and
  are discovered only by project-collection pointers.
* {#s-3oxidy <arch,m-yy30zw@60906a5} **Test files by suite.** In an adopting project a test
  file is a file that the reading of its language counts as one, under a
  directory of one of the project's declared suites; this replaces the
  `.test.js` file names and the three directories of Test files, and
  `--cross-suite` counts the project's declared suites in place of AIOS's
  three.
* {#s-5un01z <arch,m-yy30zw@60906a5} **Directives in each language's comments.** Owner
  lines, link lines, wrapper lines, implementation links and guidance references are written in the
  directive comment of the file's language reading, with the same text after
  the comment opener as in JavaScript (`@spec specs/<path>.md`,
  `@proves s-xxxxxx@hhhhhhh`, `@implements s-xxxxxx@hhhhhhh`,
  `@tested-by test/file.test.js`, `@checks i-xxxxxx@hhhhhhh` and
  `@follows g-xxxxxx@hhhhhhh`).
  {#s-rkbz86 <arch,m-yy30zw@60906a5} Wherever Concord's specs say a `//` line comment,
  `describe`, or `test` and `it`, they mean, in a file of another language,
  that language's directive comment, grouping unit and test unit.
* {#s-nrp172 <arch,m-yy30zw@60906a5} **Where code references are read.** Guidance,
  implementation, test-file and hand-check references are read in every
  implementation file under `read_directories`, outside ignored directories; comment
  recognition and content hashes follow the file's language reading, or the
  sidecar rules (`specs/spec-map-line-types.md`, Sidecar files).
* {#s-iz8176 <arch,m-58bbc0@97f6bed,m-p5u7hb@920f72c} **The record file and the page.** Verdicts
  on hand checks are recorded, in the form Recording a verdict gives, in the
  record file the project declares, and the worklist page is titled
  `<name> hand checks` with the project's declared name; AIOS's record file
  `test/interactive-passes.jsonl` and title `AIOS hand checks` are AIOS's
  declared values. {#s-m4jorm <arch,m-p5u7hb@920f72c} Each adopting project has its own
  worklist page at its own address.
* {#s-sywry8 <arch,m-u4pusr@2be69ad} **Coverage by declaration.** A measurement
  executes the adopting project's declared commands before running its
  coverage suites.
* {#s-il6j8g <arch,m-u4pusr@2be69ad} A coverage measurement runs the coverage
  suites declared by the adopting project.
* {#s-46jkes <arch,m-u4pusr@2be69ad} A coverage measurement uses the source
  directories declared by the adopting project as its source scope.
* {#s-o37apk <arch,m-u4pusr@2be69ad} A coverage measurement reads the adopting
  project's declared review file when it classifies source regions.
* {#s-k77gwh <arch,m-u4pusr@2be69ad} A failing command before
  the runs ends the measurement as a suite that fails to run does.
  {#s-c4ht17 <arch,m-u4pusr@2be69ad} The measurement writes under
  `tmp/spec-coverage/` at the project root, in every adopting project.
* {#s-jmslkk <arch,m-yy30zw@60906a5} **The same ruling labels.** The ruling labels
  `RULING (CEO)` and `RULING (architect)` are the labels in every adopting
  project, the CEO being the person whose words are recorded.

## What a project declares


## The settings file


* {#s-zstgty <s-jhtp93} **One JSON object.** `concord.json` holds exactly one JSON object.
  {#s-wz50rh <s-zstgty} Every member that this section does not mark optional is required in that object.
* {#s-waf6ar <arch,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} **Spec directories.** `spec_directories` is an optional member of the
  project's root `concord.json`.
* {#s-ar5eof <arch,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} When present, `spec_directories` is a non-empty array of non-empty project-relative directory patterns.
* {#s-4al561 <arch,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} A `spec_directories` pattern may not contain a backslash; `*` is allowed only as a complete path segment and matches one directory name. Absolute paths and `..` segments are invalid under the common configured-path rule.
* {#s-se75my <arch,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} A `spec_directories` pattern without `*` must name an existing directory.
* {#s-toyshz <arch,m-ith31r@c21f155,m-smey68@37cbb93,m-fi6q34@6b5ef4d} A `spec_directories` pattern with `*` may match no directory.
* {#s-joa2po <arch} Concord expands `spec_directories` into the unique set of matching existing directories outside `ignored_directories`; each `*` matches one directory name, and overlapping patterns include a directory only once.
  {#s-tc24wl <arch} When `spec_directories` is absent, the project's spec directory defaults to `specs`, whether or not that directory exists.
  {#s-lvs6lm <arch} When `spec_directories` is absent and the root `specs` directory does not exist, the project has no specs and no Concord command fails or reports invalid settings for that absence.
* {#s-ci3l4w <m-oxym3o@90bf233} **Intent directories.** `intent_directories` is optional.
  {#s-bd65u8 <m-oxym3o@90bf233} When present, `intent_directories` is an array of project-relative directory patterns.
  {#s-d4cr5r <m-oxym3o@90bf233} An `intent_directories` pattern follows the path syntax constraints for a `spec_directories` pattern.
  {#s-nst7o0 <m-oxym3o@90bf233} In an `intent_directories` pattern, `*` matches one directory name.
  {#s-3wexx9 <arch,m-oxym3o@90bf233} Concord reads Markdown files under each configured intent directory for motive (`m`) markers.
  {#s-j06xe6 <arch,m-oxym3o@90bf233} When `intent_directories` is absent, Concord reads no additional intent directory.
  {#s-e93ylr <arch,m-oxym3o@90bf233} During migration, a project may keep legacy motive markers in its spec directories.
  {#s-n67sod <arch,m-oxym3o@90bf233} Motive marker ids in spec and intent directories share one project-wide namespace.
* {#s-heb3sm <m-kq3ywd@720f773} **Guidance directories.** `guidance_directories` is an optional array of project-relative directory patterns, using the same syntax and glob rules as `spec_directories`.
  {#s-7416wc <m-kq3ywd@720f773} Concord reads Markdown files under configured guidance directories for guidance (`g`) markers.
  {#s-sj3jyi <m-kq3ywd@720f773} When `guidance_directories` is absent, no additional guidance directory is read.
  {#s-73dkbo <m-kq3ywd@720f773} A project may keep legacy guidance markers in its spec directories while migrating.
  {#s-v7vm5p <m-kq3ywd@720f773} Marker ids share one project-wide namespace across spec, intent and guidance directories.
* {#s-1ndqsv <m-msemdh@f4d3b9f} `implementation_identity_version` is an optional positive integer migration marker.
* {#s-1okgj5 <m-msemdh@f4d3b9f} The supported `implementation_identity_version` is `1`.
* {#s-unp9g6 <m-msemdh@f4d3b9f} Version `1` means every existing implementation group has had its current `#im-` identity materialized.
* {#s-7uo4ag <m-msemdh@f4d3b9f} Future implementation groups receive persistent nonce-based identities from `concord remap`.
* {#s-4cw7ps <m-msemdh@f4d3b9f} Concord preserves `implementation_identity_version` when reading or writing other settings.
* {#s-9bq50s <m-kq3ywd@720f773} When `concord init` creates `concord.json`, it declares `guidance_directories: ["guidance"]`.
* {#s-z95m3j <m-kq3ywd@720f773} When `concord init` creates `concord.json`, it creates `guidance/`.
* {#s-d0kwzd <m-kq3ywd@720f773} When `concord.json` already exists, `concord init` preserves its guidance-directory declaration.
* {#s-am7qu4 <s-jhtp93,m-fi6q34@6b5ef4d} **Name.** `name` is a non-empty string, the project's
  name, as in `"name": "AIOS"`.
* {#s-i0n88z <s-jhtp93,m-fi6q34@6b5ef4d} **Suites.** `suites` is a non-empty array.
* {#s-usekkl <s-jhtp93,m-fi6q34@6b5ef4d} Every `suites` entry is an object.
* {#s-56dxwc <s-jhtp93,m-fi6q34@6b5ef4d} Every suite has a `name` property whose value is a non-empty string.
* {#s-omxrw6 <s-jhtp93,m-fi6q34@6b5ef4d} No two suites have the same `name`.
* {#s-k17i03 <s-jhtp93,m-fi6q34@6b5ef4d} Every suite has a `directories` property whose value is a non-empty array of project-relative directory paths, as in `{ "name": "web", "directories": [ "packages/web-client/test" ] }`.
* {#s-p0hy2x <arch} Every configured file or directory path, including each `test_directories` or `test_files` entry, is relative to the project root and must not be absolute or escape the root through a `..` path segment.
* {#s-wenl9f <arch,s-jhtp93,m-jz8p3b@ccdaa82,m-fi6q34@6b5ef4d} **Languages.** `languages` is a non-empty array.
* {#s-sniy4u <arch,s-jhtp93,m-jz8p3b@ccdaa82,m-fi6q34@6b5ef4d} Each `languages` entry is one of `javascript`, `typescript`, `css`, `html`, `rust` or `bash`, naming a reading defined in Language readings.
* {#s-re769l <s-jhtp93,m-fi6q34@6b5ef4d} **Read directories.** `read_directories` is an array.
* {#s-j9gjiz <s-jhtp93,m-fi6q34@6b5ef4d} Concord reads code and guidance references under the directories matched by `read_directories`.
* {#s-bpzckm <s-jhtp93,m-fi6q34@6b5ef4d} **Ignored directories.** `ignored_directories` is an array of directory
  names never read at any depth.
  {#s-zupjie <s-jhtp93,m-fi6q34@6b5ef4d} A path segment `*` in `read_directories` stands for every
  directory at that place, so `packages/*` names each directory directly
  under `packages`.
* {#s-wu6tv6 <s-jhtp93,m-fi6q34@6b5ef4d} **Record file.** `record_file` is the path of the record
  file for hand-check verdicts, relative to the project root.
* {#s-8e5lcx <s-zstgty} **File-wide relationship exceptions.** `validate` does not refuse solely because a file-wide code relationship originates in a file listed in `file_wide_relationship_exceptions`.
* {#s-od2axj <s-zstgty} `file_wide_relationship_exceptions` is an optional, non-empty array of project-relative source-file paths.
* {#s-z5kxid <s-zstgty} Each `file_wide_relationship_exceptions` path is exact and contains no `*` wildcard.
* {#s-0h4a2x <s-zstgty} Each path in `file_wide_relationship_exceptions` names an existing regular file.
* {#s-ykjtns <s-zstgty} `diagnostics` continues to report file-wide code relationships from files listed in `file_wide_relationship_exceptions`.
* {#s-pwo03p <arch,s-jhtp93,m-smey68@37cbb93,m-fi6q34@6b5ef4d} **Observations file.** `observations_file` is optional. When present, it names the project's observations file, as in `"observations_file": "observations.md"`.
* {#s-05w2v7 <arch,s-jhtp93,m-smey68@37cbb93,m-fi6q34@6b5ef4d} An `observations_file` path must be outside every matched spec, intent and guidance directory.
  {#s-bf7qnq <arch,m-fi6q34@6b5ef4d} A project whose `concord.json` declares no
  `observations_file` holds no observations, so every observation citation
  in it is dangling.
* {#s-bqv6fu <arch,s-jhtp93,m-fi6q34@6b5ef4d} **Rules files.** `rules_files` is optional.
  When present it is an array, possibly empty, of paths relative to the
  project root, as in `"rules_files": [ "AGENTS.md", "CLAUDE.md" ]`.
* {#s-nd0f73 <arch,s-jhtp93,m-fi6q34@6b5ef4d} No path in `rules_files` names the project's observations file.
* {#s-0w4rbg <arch} A project that declares none has no rules files.
* {#s-kjbai1 <s-jhtp93,m-fi6q34@6b5ef4d} **Coverage.** `coverage` is optional.
* {#s-6kb9rp <s-jhtp93,m-fi6q34@6b5ef4d} When present, `coverage` is an object.
* {#s-q7nlcz <s-jhtp93,m-fi6q34@6b5ef4d} A present `coverage` object has a required `runs` member containing a non-empty array of measurement runs.
* {#s-3zm4so <s-jhtp93,m-fi6q34@6b5ef4d} Each measurement run is an object with `name` and `directory` members.
* {#s-n7g8m3 <s-jhtp93,m-fi6q34@6b5ef4d} A run's `directory` is relative to the project root and names the directory from which that run starts.
* {#s-i0ipcw <s-jhtp93,m-fi6q34@6b5ef4d} A run's `runner` member is optional; it is `bash` for a Bash-script run and absent for the existing Jest run.
* {#s-gh2v4k <s-jhtp93,m-fi6q34@6b5ef4d} `commands_before` is an array of shell commands run in order at the project root before the measurement runs.
* {#s-7wugmz <s-jhtp93,m-fi6q34@6b5ef4d} `source_directories` names the source in scope, with `*` interpreted as in `read_directories`.
* {#s-dyli1g <s-jhtp93,m-fi6q34@6b5ef4d} `review_file` is the path of the review file relative to the project root.
* {#s-se5t5i <m-fi6q34@6b5ef4d} **Project-level legacy key name: `sName`.** At the project root, `sName` is accepted as an alias for `name`.
* {#s-jp5vdm <m-fi6q34@6b5ef4d} **Project-level legacy key name: `vaSuite`.** At the project root, `vaSuite` is accepted as an alias for `suites`.
* {#s-zar0m0 <m-fi6q34@6b5ef4d} **Project-level legacy key name: `vsLanguage`.** At the project root, `vsLanguage` is accepted as an alias for `languages`.
* {#s-lu8ks3 <m-fi6q34@6b5ef4d} **Project-level legacy key name: `vsDirRead`.** At the project root, `vsDirRead` is accepted as an alias for `read_directories`.
* {#s-axp77r <m-fi6q34@6b5ef4d} **Project-level legacy key name: `vsDirIgnored`.** At the project root, `vsDirIgnored` is accepted as an alias for `ignored_directories`.
* {#s-1rrgwe <m-fi6q34@6b5ef4d} **Project-level legacy key name: `sPathRecord`.** At the project root, `sPathRecord` is accepted as an alias for `record_file`.
* {#s-yir92r <m-fi6q34@6b5ef4d} **Project-level legacy key name: `sPathObservations`.** At the project root, `sPathObservations` is accepted as an alias for `observations_file`.
* {#s-b6ub92 <m-fi6q34@6b5ef4d} **Project-level legacy key name: `vsPathRules`.** At the project root, `vsPathRules` is accepted as an alias for `rules_files`.
* {#s-v91yy7 <m-fi6q34@6b5ef4d} **Project-level legacy key name: `aCoverage`.** At the project root, `aCoverage` is accepted as an alias for `coverage`.
* {#s-yjs8mx <m-fi6q34@6b5ef4d} **Project-level legacy key name: `dirs_specs`.** At the project root, `dirs_specs` is accepted as an alias for `spec_directories`.
* {#s-ijn7io <m-fi6q34@6b5ef4d} **Project-level legacy key name: `dirs_intents`.** At the project root, `dirs_intents` is accepted as an alias for `intent_directories`.
* {#s-rdpdbw <m-fi6q34@6b5ef4d} **Project-level legacy key name: `dirs_guidance`.** At the project root, `dirs_guidance` is accepted as an alias for `guidance_directories`.
* {#s-qfibyy <m-fi6q34@6b5ef4d} **Suite legacy key names.** Within a suite object,
  `sName` and `vsDir` are accepted as aliases for `name` and `directories`,
  respectively.
* {#s-qrfqw2 <m-fi6q34@6b5ef4d} **Coverage legacy key names.** Within the
  `coverage` object, `vaRun`, `vsCommandBefore`, `vsDirSource` and
  `sPathReview` are accepted as aliases for `runs`, `commands_before`,
  `source_directories` and `review_file`, respectively.
* {#s-wfarvc <m-fi6q34@6b5ef4d} **Run legacy key names.** Within each coverage run,
  `sName`, `sDirRun` and `sRunner` are accepted as aliases for `name`,
  `directory` and `runner`, respectively.
* {#s-ulp42m <m-fi6q34@6b5ef4d} **Legacy key warning.** Every occurrence of an accepted legacy key emits exactly one warning line to standard error.
* {#s-tafb01 <m-fi6q34@6b5ef4d} A legacy-key warning has the form `concord.json: <legacy-path> is deprecated; use <canonical-path> (see specs/concord-process.md#the-settings-file)`.
* {#s-36656r <m-fi6q34@6b5ef4d} A legacy-key warning does not make the settings invalid or change the command's result.
* {#s-np5ty8 <m-fi6q34@6b5ef4d} **Conflicting key aliases.** A JSON object that holds
  both a canonical key and its legacy alias for the same value is invalid,
  even when their values are equal. This rule applies at the project root,
  within suite objects, within `coverage` and within run objects. The command
  prints `concord.json: <canonical-path> conflicts with legacy key <legacy-path>`
  to stderr, exits 2 and acts on nothing.
* {#s-6qvfw8 <s-jhtp93} **Invalid JSON problem.** When `concord.json` is not valid JSON, the settings parser returns the problem `concord.json is not one JSON object`.
* {#s-z2z2j1 <s-jhtp93} **Invalid root problem.** When valid JSON in `concord.json` is not one object, the settings parser returns the problem `concord.json is not one JSON object`.
* {#s-y64nb6 <s-jhtp93} **Schema problem location.** When a JSON object has a missing, invalid or unknown member, the settings parser's problem identifies the offending member or path.
* {#s-znxg52 <s-jhtp93} **Missing settings file diagnostic.** When `concord.json` is missing or unreadable, the settings reader returns a diagnostic that names the file.
* {#s-g4x1k4 <s-jhtp93,m-fi6q34@6b5ef4d} **No coverage declared.** When
  `spec-coverage` runs in a project whose `concord.json` holds no `coverage`,
  it prints to standard error one line saying the project declares no
  coverage.
* {#s-1stcby <s-jhtp93,m-fi6q34@6b5ef4d} When `spec-coverage` runs in a
  project whose `concord.json` holds no `coverage`, it exits with status 2.

## Language readings


* {#s-3fzgrr <m-efrniq@9d737ed} The user asked for language support to live in one file per language.
* {#s-rh750h <m-efrniq@9d737ed} **One module per language.** The language-specific reading for each supported programming language resides in its own dedicated language module file.
* {#s-p54hx2 <m-efrniq@9d737ed} **Shared checker boundary.** The checker consumes language modules through one common reading interface. It owns project traversal, spec and link resolution, coverage, reporting and shared language-independent helpers; it does not select language behavior through extension lists or language-specific branches spread through the checker. Adding a language means adding its reading module and registering that module in one central language registry.
* {#s-k9xdwy <m-efrniq@9d737ed} **Language module contract.** A language reading declares its language name.
* {#s-xp3ei7 <m-efrniq@9d737ed} A language reading declares the file extensions it supports.
* {#s-2t4tbs <m-efrniq@9d737ed} A language reading determines whether a source file is a test file.
* {#s-1lzwxr <m-efrniq@9d737ed} A language reading returns source text for a file it reads.
* {#s-ovyl2e <m-efrniq@9d737ed} A language reading locates comments and directive markers in source text.
* {#s-cn3oqp <m-efrniq@9d737ed} A language reading determines the test units in a test file.
* {#s-pg0vpb <m-efrniq@9d737ed} A language reading associates each supported stable identity marker with its test unit.
* {#s-ytxfg0 <m-efrniq@9d737ed} A language reading normalizes source content for comparison.
* {#s-24nin4 <m-efrniq@9d737ed} Each test unit exposes its declaration-start location.
* {#s-ke7dcy <m-efrniq@9d737ed} Each test unit exposes the comment form used for its stable identity marker.
* {#s-93643t <m-efrniq@9d737ed} Shared Concord code validates stable test-unit identities.
* {#s-uuemtd <m-efrniq@9d737ed} Shared Concord code determines file-header directive groups from comment locations.
* {#s-5qkgm9 <m-efrniq@9d737ed} Shared Concord code determines indentation-scoped directive groups from comment locations.
* {#s-k6laav <m-efrniq@9d737ed} Language readings do not assign directive ownership based on language syntax or test-framework nesting.
* {#s-5sx69i <m-edoxhm@944a707} Each language reading exposes named function and method regions for the tree viewer, with the declaration name and physical source range; regions are returned in source order and retain nesting, while readings with no supported declarations return an empty list.
* {#s-9fk6j3 <m-y2l3xm@91f2a22} **Bash comments.** A `#` begins a comment only where Bash grammar permits it; a `#` inside single-quoted, double-quoted or ANSI-C-quoted text, an escaped word, or a here-document body does not begin a comment.
* {#s-sqyhjm <m-y2l3xm@91f2a22} **Bash directives.** A full-line Bash comment may carry `@spec`, `@proves`, `@guards`, `@follows`, `@implements`, `@tested-by` or `@checks` directives, using the same meanings and source-group placement rules as other script languages.
* {#s-eomkj8 <m-y2l3xm@91f2a22} A shebang beginning `#!` on the first line is not read as a Bash directive.
* {#s-fptplo <m-y2l3xm@91f2a22} A Bash here-string (`<<<`) supplies a word to its command; it does not begin a here-document or hide following lines from comment and directive reading.
* {#s-vdv2uu <arch} The reading removes a backslash immediately followed by a newline before deciding whether a `#` at the start of the next word begins a comment.
* {#s-mfkc16 <arch} A here-document delimiter is matched after shell quote removal, including when quoted and escaped portions are concatenated in one delimiter word.
* {#s-yrnp5s <m-x1h6py@fa7f24d} For Bash parsing, each CRLF pair is equivalent to one LF line ending, including in escaped continuations and here-document delimiter termination; the carriage return is not part of a continued shell word or closing delimiter.
* {#s-wbx0sc <m-x1h6py@fa7f24d} On CRLF input, source slices and offsets refer to the original text.
* {#s-00p5e4 <m-x1h6py@fa7f24d} A CRLF pair counts as one physical line ending for reported source line numbers and ranges.
* {#s-3rt4nj <arch} A `<<` shift operator inside an arithmetic expansion is not a here-document introducer.
* {#s-g76ukd <s-k9xdwy,m-y2l3xm@91f2a22} **Bash normalization.** The normalized text of a Bash file preserves shell words and literals while removing comments.
* {#s-wqmdfn <s-k9xdwy,m-y2l3xm@91f2a22} A Bash file under a configured test directory is a test file when its name matches `*.test.sh`, `*.test.bash`, `test_*.sh`, `*_test.sh` or `run_tests.sh`.
* {#s-shxv5z <s-k9xdwy,m-y2l3xm@91f2a22} An exact Bash file path listed in `test_files` is a test file.
* {#s-9mj5o1 <s-k9xdwy,m-y2l3xm@91f2a22} Each Bash test file contains exactly one test unit.
* {#s-iygaes <s-k9xdwy,m-y2l3xm@91f2a22} A Bash test unit is named by its file's basename.
* {#s-wt2uai <s-k9xdwy,m-y2l3xm@91f2a22} A Bash test unit's source range covers its entire file.
* {#s-tty9h2 <s-k9xdwy,m-y2l3xm@91f2a22} Bash test files do not declare Concord test wrappers.
* {#s-55ezqi <m-gd4p2n@a6899de,m-crpm38@dfb3e45,arch} A Bash test file's single whole-file unit places its identity marker in a trailing Bash comment on the final physical line of the first non-shebang logical command. When that command continues across lines, the marker follows its final continuation line; adding the marker does not split or alter the command. The Bash reading associates the marker at that language-defined location with the file's sole test unit, without requiring the marker's physical line to equal the command's first line.

* {#p-jczx2d >specs/spec-map.md#test-files-and-owner-lines,s-pjx54j,s-2l6ys1,specs/spec-map.md#statements-that-describe-a-test}
  The JavaScript reading is the one `specs/spec-map.md` and its siblings write
  out: `//` directives, `describe` groups and `test` and `it` units with their
  `.each`, `.only` and `.skip` forms, names read from string literals, the
  jest docblock pinned above the header, declared test wrappers and code
  normalisation. Implementation files read `@implements`, `@tested-by` and
  `@checks` groups throughout the file, with an initial contiguous header
  group applying file-wide and later groups applying to their source regions
  (`specs/spec-map-line-types.md`, Code references); test files read
  `@implements` groups over source regions (`specs/spec-map.md`, Statements that
  describe a test). CSS has the comment,
  literal, implementation-directive and
  normalisation parts only, as Code normalisation gives them.

### JavaScript

* {#s-wthfms <arch,m-yy30zw@60906a5} **Files.** The JavaScript reading reads files whose
  names end `.js`, `.mjs`, `.cjs` or `.jsx`. {#s-dnog08 <arch,m-yy30zw@60906a5} A test file
  is such a file under a configured test directory whose name ends
  `.test.js`, `.test.mjs`, `.test.cjs` or `.test.jsx`, or is explicitly listed
  in `test_files`; it is read with the
  same comments, directives, test and grouping units and header as a
  `.test.js` file.
* {#s-5b1pwd <arch,m-yy30zw@60906a5} The JavaScript reading parses JSX syntax in files whose names end `.jsx`.
* {#s-mz9otb <arch,m-yy30zw@60906a5} The TypeScript reading parses JSX syntax in files whose names end `.tsx`.
* {#s-lwbls1 <arch,m-yy30zw@60906a5} **JSX literal content.** JSX text and the string values of JSX attributes are literals: nothing inside them is read as a directive or as a `describe`, `test` or `it` call, and punctuation in JSX text does not open a JavaScript literal or comment. {#s-z7g07z <arch,m-yy30zw@60906a5} A comment
  inside a JSX expression container, as `{/* … */}`, is a block comment,
  so a directive keyword in it is no directive.
  {#s-6t6hbx <arch} For JavaScript code normalization, characters in JSX text receive the JSX-text classification and characters in JSX attribute string values receive the attribute-string classification; characters in JSX expressions retain their JavaScript classification.
* {#s-9guyrl <arch,m-yy30zw@60906a5} **No JSX elsewhere.** A file whose name ends `.js`,
  `.mjs` or `.cjs` is read with no JSX: a `<` in it never opens a JSX
  element.
* {#s-nl54ky <arch} The JavaScript JSX parser returns no program when source is
  syntactically invalid instead of throwing; the reading then treats the
  source as unparsed text.
* {#s-yu9dcv <arch,m-yy30zw@60906a5} **JSX text normalisation.** In the normalised text of a `.jsx` file, every run of whitespace in JSX text becomes one space.
* {#s-xg7vjk <arch,m-yy30zw@60906a5} The normalised text of a `.jsx` file keeps JSX attribute string values as written.

### TypeScript

* {#s-6iteu3 <arch,m-jz8p3b@ccdaa82} **Source files.** The TypeScript reading reads files whose names end `.ts` or `.tsx`.
* {#s-ghis6o <arch,m-jz8p3b@ccdaa82} A TypeScript file under a configured test directory is a test file when its name ends `.test.ts` or `.test.tsx`.
* {#s-ynddle <arch,m-jz8p3b@ccdaa82} A TypeScript file explicitly listed in `test_files` is a test file.
* {#p-98g6p3 >s-rv4wbq,s-b05h80,s-fbqdbv,s-5qkgm9,s-pjx54j,s-8xr9d5,s-qkq11z} TypeScript comment, directive, source-group and wrapper behavior follows the shared Concord language-reading contracts.
* {#s-4a649q <arch,m-jz8p3b@ccdaa82} Comment offsets returned for a TypeScript reading refer to positions in the original source text, not text masked for parsing.
* {#s-qkq11z <arch,m-jz8p3b@ccdaa82} **Tests and groups.** TypeScript uses JavaScript's `describe`,
  `test` and `it` calls, including their supported modifiers and declared
  wrappers, as grouping and test units; test names follow the JavaScript
  reading.
* {#s-me9dys <arch,m-jz8p3b@ccdaa82} **Normalisation.** TypeScript normalization removes comments outside literals.
* {#s-ofl0ov <arch,m-jz8p3b@ccdaa82} TypeScript normalization removes syntax erased by TypeScript from normalized source.
* {#s-xsehoc <arch,m-jz8p3b@ccdaa82} TypeScript normalization preserves runtime syntax and literal contents.
* {#s-mnq4ul <arch} A type-only export declaration is erased from normalized runtime
  source; in a mixed export, type-only specifiers are erased while value
  specifiers and the syntax needed to export them remain.
* {#s-y95kc0 <arch,m-yy30zw@60906a5} **TSX text normalisation.** In the normalised text of a `.tsx` file, every run of whitespace in JSX text becomes one space.
* {#s-ijgfvl <arch,m-yy30zw@60906a5} The normalised text of a `.tsx` file keeps JSX attribute string values as written.

### HTML

* {#s-nachij <arch,m-yy30zw@60906a5} **Files.** The HTML reading reads files whose names
  end `.html` or `.htm`. {#s-uhmyhr <arch,m-yy30zw@60906a5} The HTML reading never
  classifies an HTML file as a test file.
* {#s-qwlue5 <arch,m-yy30zw@60906a5} In HTML files, `@spec`, `@proves`, `@guards` and
  `@test-wrapper` comments do not create test ownership, proof, guard or wrapper
  relationships.
* {#s-2moieq <arch,m-yy30zw@60906a5} **HTML comment spans.** Outside `<script>` and `<style>` content, an HTML comment starts at `<!--` and ends at the next `-->`.
* {#s-37d7y5 <arch,m-yy30zw@60906a5} A `<!--` sequence inside an HTML attribute value does not start an HTML comment.
  {#s-1j5z4y <arch,m-yy30zw@60906a5} Nothing inside the content
  of a `<script>` or `<style>` element or inside an attribute value is read
  as a directive.
* {#s-2nnztd <arch,m-yy30zw@60906a5} **Directive comment boundary.** An HTML directive comment opens and closes on one line and has only whitespace outside its directive text.
* {#s-x6hqft <arch,m-yy30zw@60906a5} The text between `<!--` and `-->`, trimmed, is the directive text, as in `<!-- @checks i-xxxxxx@hhhhhhh -->`, `<!-- @implements s-xxxxxx@hhhhhhh -->`, `<!-- @tested-by test/page.test.js -->` or `<!-- @follows g-xxxxxx@hhhhhhh -->`.
* {#s-jsskax <arch,m-yy30zw@60906a5} The HTML reading classifies text inside an actual HTML comment span as `m`, and comment-like text inside an attribute value as `c`.
  {#s-zney60 <arch,m-yy30zw@60906a5} A comment whose
  trimmed text begins `@implements`, `@tested-by`, `@checks` or `@follows`
  is read as that directive, well formed or not; one spanning several
  lines, or sharing its line with other text, is malformed.
* {#s-qb233y <arch,m-yy30zw@60906a5} **Header.** An HTML file's header ends at its first
  line holding, outside comments, anything but whitespace and a
  `<!DOCTYPE …>` declaration, so its directives may sit above or below the
  doctype.
* {#s-zsxa7g <arch,m-yy30zw@60906a5} **Normalisation.** The normalised text of an HTML
  file is its text with every comment removed, then every run of
  whitespace collapsed to one space and both ends trimmed.

### Rust

* {#s-jqqjjj <arch,m-yy30zw@60906a5} **Files.** The Rust reading reads files whose names
  end `.rs`. {#s-rdpnaf <arch,m-yy30zw@60906a5} An `.rs` file under a configured
  test directory is a Rust test file. {#s-kp16mu <arch,m-yy30zw@60906a5} An `.rs`
  file explicitly listed in `test_files` is a Rust test file.
* {#s-z6r8qu <arch,m-yy30zw@60906a5} **Comments and literals.** Its comments are `//` line
  comments, `///` and `//!` doc comments among them, and `/* */` block
  comments, which nest. {#s-p069rs <arch,m-yy30zw@60906a5} Its literals are strings with
  escapes, raw strings `r"…"` and `r#"…"#` with any number of `#`, byte and
  raw byte strings, and character literals, a `'` opening one only when one
  character or one escape and then a `'` follow it, and a lifetime otherwise.
  {#s-m7xrlq <arch,m-yy30zw@60906a5} Nothing inside a literal or a comment is read as a
  directive.
* {#s-trdu1m <arch,m-yy30zw@60906a5} **Directives.** A directive is a `//` line comment
  that is not a doc comment, the line optionally indented, as
  `// @proves s-xxxxxx@hhhhhhh`, `// @implements s-xxxxxx@hhhhhhh`,
  `// @tested-by test/path.test.rs` or `// @checks i-xxxxxx@hhhhhhh`.
  {#s-wut129 <arch,m-yy30zw@60906a5} A directive keyword at
  the start of a doc comment's or a block comment's text is no directive.
* {#s-846yjd <arch,m-yy30zw@60906a5} **Tests and groups.** A function item is a test
  unit when it carries an attribute outside comments and literals whose path is
  `test` or ends in `::test`. {#s-3cyz1y <arch,m-yy30zw@60906a5} This includes
  `#[test]` and `#[tokio::test]`.
  {#s-qi99eu <arch,m-yy30zw@60906a5} A Rust test unit is named by its function
  identifier. {#s-n4r9dw <arch,m-yy30zw@60906a5}
  An inline module, `mod <identifier> {`, is a grouping unit named by its
  identifier, enclosing every item inside its braces; a module declared with
  no body, `mod a;`, is none.
* {#s-8tx2ob <arch,m-yy30zw@60906a5} **Owner-line placement.** A run of Rust owner lines sits
  directly above a test or grouping unit when every line between the run's
  last line and the item's `fn` or `mod` line is an outer attribute (`#[…]`)
  or a doc comment and no line from the run to the item is blank. `@proves`,
  `@guards` and test `@implements` directives instead define source regions
  by their indentation and do not need to sit above an item.
* {#s-zrjuk3 <arch,m-yy30zw@60906a5} **Header.** A Rust file's header ends at its first
  line holding code once comments are masked; an inner attribute (`#![…]`)
  is code, and nothing is pinned above the header.
* {#s-op9bak <arch,m-yy30zw@60906a5} **Test modules.** An owner line directly above a test
  module inside a source file is block-level and owns every test inside that
  module. Proof, guard and test-implementation groups do not inherit through
  module nesting; a test uses the groups whose source ranges overlap it.
* {#s-k6leed <arch,m-yy30zw@60906a5} **No wrappers.** Wrapper lines are read only in
  JavaScript files; in a Rust file a wrapper line is misplaced.
* {#s-1a9ecj <arch,m-yy30zw@60906a5} **Normalisation.** The normalised text of a Rust file
  is its source with every comment, doc comments included,
  removed outside literals, then every run of whitespace outside literals
  removed, except a run between two characters each a letter, a digit or
  `_`, which becomes one space.

## Guidance delivery


## Porting a project in place

* {#p-1xpgkz >g-d5i1wu} Motive handling during retroactive adoption follows this guidance.
* {#p-pfvicr >specs/spec-map-line-types.md#retyping-a-spec} A ported spec's lines
  are typed by the guidance of Retyping a spec, in whatever project they sit.
* {#p-i5ffmn >g-qm3hj7} Every porting batch ends with the assign command and a
  fixer that re-stamps the links the batch left stale, as in AIOS.

## Dependencies

* {#p-at2wkv >specs/spec-map.md,specs/spec-map-line-types.md,specs/spec-map-interactive.md}
  The three Concord specs, whose sections this spec cites by name with no
  file.
* {#p-nevd9z >specs/build.md} `specs/build.md`, the build spec of the
  project these specs sit in: its toolchain, its suite and its commands.
