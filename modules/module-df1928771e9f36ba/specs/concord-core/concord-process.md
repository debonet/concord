# Concord Process

Statement ids: complete

{#s-00de8c <arch} When a packaged default-guidance file conflicts with existing content, `concord init` does not invoke hook installation.
* {#s-05w2v7 <arch,s-jhtp93,m-smey68,m-fi6q34} An `observations_file` path must be outside every matched spec, intent and guidance directory.
  {#s-08fa10 <arch} If an existing `concord.json` has both guidance-directory keys or its selected guidance-directory value is not an array, `concord init` reports a settings problem and makes no setup-file writes.
* {#s-0f981a <m-x6ducn} `remap` assigns missing semantic ids and refreshes ids, stamps and resolvable references.
* {#s-0h4a2x <s-zstgty} Each path in `file_wide_relationship_exceptions` names an existing regular file.
* {#s-0w4rbg <arch} A project that declares none has no rules files.
* {#s-1a27ed <arch} A packaged default-guidance file conflict prevents `concord init` from installing the commit hook.
* {#s-1c92e8 <arch} If a packaged default-guidance file's destination already exists with different content, `concord init` leaves it untouched and reports the conflicting path.
* {#s-1ev5ab <m-97esna} The version-controlled hook runs `concord validate` with no flags.
* {#s-1ndqsv <m-msemdh} `implementation_identity_version` is an optional positive integer migration marker.
* {#s-1okgj5 <m-msemdh} The supported `implementation_identity_version` is `1`.
* {#s-1rrgwe <m-fi6q34} **Project-level legacy key name: `sPathRecord`.** At the project root, `sPathRecord` is accepted as an alias for `record_file`.
* {#s-1stcby <s-jhtp93,m-fi6q34} When `spec-coverage` runs in a
  project whose `concord.json` holds no `coverage`, it exits with status 2.

## Guidance delivery


## Porting a project in place

* {#s-1u8bef <m-b2shvm} **Everything else reports.** Every other entry of the
  checker's whole-tree report leaves a commit allowed.
* {#s-20r89c <m-msemdh} `concord get #im-<id>` returns the implementation group's owned source text, and `concord find #im-<id>` returns its current source range. The persistent ID resolves independently of the group's path and line range; before migration, the compatibility location-derived ID remains resolvable until its marker is materialized.
* {#s-217nn4 <arch,m-2794qp} When the gate exits 0, its only line on stdout is `Gate: pass`.
* {#s-21k5g0 <m-n38bsc} Before returning a result, `get` and `find` compare each indexed source file's recorded size and modification time with its current values; when a file changed, they reread and re-index that file only, update its tag entries, then resolve the requested tag against the refreshed index.
* {#s-2bfaga <m-musv03} `concord validate` prints a non-blocking completeness summary immediately before its final `Gate:` line. The summary reports whole-project counts of incomplete specification files under `spec_directories`, placeholder statement ids, statements without test proof, statements without implementation evidence, and implementation regions without a specific test-unit link; it excludes documents under `intent_directories` and `guidance_directories` from the incomplete-specification count, includes findings from incomplete specifications, counts placeholders separately from missing test and implementation evidence, and excludes intentionally `not-yet-implemented` statements from the missing-implementation count.
* {#s-2db8a8 <m-x6ducn} `clean` clears only the current project's persistent Concord parsing cache.
* {#s-2dc54f <m-d89af7} When `concord.json` exists, `concord init` ensures `intent` is present in its `intent_directories` or legacy `dirs_intents` array, preserving every existing entry so project-owned motives remain indexed.
* {#s-2fs4an <arch} A command that acts on a project, run where no
  `concord.json` is found, prints a line naming the missing file to stderr.
* {#s-2ll81p <m-97esna} `concord validate --allow-file-wide --allow-uncovered-code` still checks all references, ids, hashes, required implementation links, and all other ordinary gate conditions.
* {#s-34k0c2 <m-31dbd9} If hook installation refuses because the validation gate fails, `concord init` leaves the hook uninstalled.
* {#s-36656r <m-fi6q34} A legacy-key warning does not make the settings invalid or change the command's result.
* {#s-39o0xv <arch,m-f9xsif} **Master command usage.** With no arguments or `--help`,
  `concord` prints its usage and exits 0. With an unknown utility, it prints
  its usage to standard error and exits 2. For a known utility, it passes all
  remaining arguments in order, preserves the working directory and standard
  streams, and exits with that utility's status.
* {#s-3kekog <arch} When deciding whether an existing build command invokes Concord, `concord init` counts only a command that shell execution can run; text in a shell comment, quoted string or here-document does not count.
* {#s-3q9f1m <arch,m-58bbc0,m-p5u7hb} The worklist page is
  titled `<name> hand checks` with the project's declared name; AIOS's
  declared title is `AIOS hand checks`.
* {#s-3wexx9 <arch,m-oxym3o} Concord reads Markdown files under each configured intent directory for motive (`m`) markers.
  {#s-3zm4so <s-jhtp93,m-fi6q34} Each measurement run is an object with `name` and `directory` members.
* {#s-41fe18 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”
* {#s-46jkes <arch,m-u4pusr} A coverage measurement uses the source
  directories declared by the adopting project as its source scope.
* {#s-4a8n2d <arch,m-58bbc0,m-p5u7hb} Verdicts on hand checks
  are recorded, in the form Recording a verdict gives, in the record file
  the project declares; AIOS's declared record file is
  `test/interactive-passes.jsonl`.
* {#s-4al561 <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern may not contain a backslash; `*` is allowed only as a complete path segment and matches one directory name. Absolute paths and `..` segments are invalid under the common configured-path rule.
* {#s-4cw7ps <m-msemdh} Concord preserves `implementation_identity_version` when reading or writing other settings.
* {#s-4e02kl <m-vuxnnk} The path values `.` and `./` in `test_directories` denote the project root.
* {#s-4ebxr3 <arch,m-1qg3ua} `test-refine` remains a compatibility alias for `migrate test-refine` (`specs/test-refinement.md`).
* {#s-4pq89a <m-u4pusr,m-f9xsif} **Utility commands.** Concord's utility implementations live under `~/@concord/bin`; agents and project build targets invoke them through the `concord` master command.
* {#s-53bba1 <m-d89af7} Concord packages the three modularity principles in `guidance/concord-defaults/modularity.md` as separate guidance markers, one marker per principle, and does not package them as default motives for initialization.
* {#s-5558fm <m-97esna} A check scoped to one complete specification refuses entries selected by that specification's fence rules; an entry in those rules does not thereby become a global refusal for incomplete-spec checks.
* {#s-56dxwc <s-jhtp93,m-fi6q34} Every suite has a `name` property whose value is a non-empty string.
* {#s-599efd <m-x6ducn} **Where code references are read.** Guidance,
  implementation, test-file and hand-check references are read in every
  implementation file under `read_directories`, outside ignored directories; comment
  recognition and content hashes follow the file's language reading, or the
  sidecar rules (`specs/artifact-markers.md`, Sidecar files).
* {#s-5c8nup <m-vuxnnk} Each file named by `test_files` is read as a test file even when its location or name does not meet the configured language reading's normal test-file discovery rules.
* {#s-5d2kk8 <m-97esna} `validate --allow-file-wide` permits otherwise valid file-wide code relationships while checking the rest of the project under the same rules.
* {#s-5hdp8m <m-d89af7} When `concord init` adds `intent` to an existing project's configured intent-directory array, it creates the project's `intent/` directory when that path does not exist, before running remap.
* {#s-62b8ec <m-f75zwe,m-1irlik} **Names carry nothing.** The checker reads no case id
  and no proof meaning in a test's name: it reports no id as untested and
  no test name as an orphan, in a test file of any language. A test's proof
  links come from the resolving `@proves` groups whose source regions overlap it.

## Guarding a proof


## Linking an absence


## What stops a commit

* {#s-682lab <m-iuiuhc} `concord get` and `concord find` each accept one or more tag ids as positional arguments and return one result for each argument in the same order.
* {#s-6kb9rp <s-jhtp93,m-fi6q34} When present, `coverage` is an object.
* {#s-6qvfw8 <s-jhtp93} **Invalid JSON problem.** When `concord.json` is not valid JSON, the settings parser returns the problem `concord.json is not one JSON object`.
* {#s-6r8ua1 <m-31dbd9} Before installing the commit hook, `concord init` establishes the integrity baseline for the project's active specification statements using the normal `concord remap` behavior; existing integrity records are preserved and remap's refusal to replace a recorded hash still applies.
* {#s-70oy5k <m-97esna} A validation error for a file-wide relationship names its source and directs the agent to `concord migrate link-refine --next`; an implementation region with no test-unit link directs the agent to `concord migrate test-refine --next`.
* {#s-73dkbo <m-kq3ywd} A project may keep legacy guidance markers in its spec directories while migrating.
  {#s-7416wc <m-kq3ywd} Concord reads Markdown files under configured guidance directories for guidance (`g`) markers.
  {#s-76vj6d <m-vuxnnk} A file named by both `test_files` and a test directory is read once.
* {#s-770aa4 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”
* {#s-78a219 <arch} A packaged default-guidance file conflict makes `concord init` return nonzero.
* {#s-78d0d7 <m-d89af7} On every successful `concord init`, Concord installs each packaged default-guidance file that is missing from the adopting project's `guidance/concord-defaults/` directory, including when initialization is rerun on an existing project. Identical installed files are left unchanged, so the operation is idempotent and later Concord releases can add defaults as new files.
* {#s-79c54d <m-d89af7} When `concord.json` exists, `concord init` ensures `guidance` is present in its `guidance_directories` or legacy `dirs_guidance` array, preserving every existing directory entry.
* {#s-7qhptx <arch} The command exits 2 before performing its project operation when no `concord.json` is found.
* {#s-7uo4ag <m-msemdh} Future implementation groups receive persistent nonce-based identities from `concord remap`.
* {#s-7wugmz <s-jhtp93,m-fi6q34} `source_directories` names the source in scope, with `*` interpreted as in `read_directories`.
* {#s-8e3cfe <m-x6ducn} A pointer target outside the spec set refuses the commit unless it is a valid project-collection target (`specs/artifact-markers.md`, Pointers); a malformed collection target refuses the commit as any malformed pointer target does.
* {#s-8e5lcx <s-zstgty} **File-wide relationship exceptions.** `validate` does not refuse solely because a file-wide code relationship originates in a file listed in `file_wide_relationship_exceptions`.
* {#s-91be28 <m-97esna} A validation failure prints each refusing entry and exits 1; entries for file-wide links direct the agent to `concord migrate link-refine --next`, and uncovered implementation regions direct it to `concord migrate test-refine --next`.
* {#s-92u5vq <arch,m-u4pusr} **Run from the project root.** Every Concord command but
  `agents-sync` acts on the adopting project whose root is its working directory.
* {#s-9bq50s <m-kq3ywd} When `concord init` creates `concord.json`, it declares `guidance_directories: ["guidance"]`.
* {#s-9xh4or <m-97esna} The `--guidance` lookup is available through `query`.
* {#s-a6m648 <arch,m-itacmk} `concord validate` refuses every implementation region of a complete specification that has an explicit `#it-` integration-test link but no resolving `#ut-` unit-test link; `--allow-uncovered-code` permits this missing-unit-test finding without disabling other validation. Existing regions linked only to unresolved legacy `#t-` test units do not have current unit-test evidence.
* {#s-ab7cb4 <arch} When a packaged default-guidance file conflicts with existing content, `concord init` does not create or modify `concord.json`.
* {#s-ael0sz <m-31dbd9} After writing valid project settings and build commands, `concord init` invokes `concord concord-hook install`.
* {#s-agm5l1 <m-f9xsif,m-31dbd9} `concord init` exits 1 when the validation gate or hook installation needs attention.
* {#s-am7qu4 <s-jhtp93,m-fi6q34} **Name.** `name` is a non-empty string, the project's
  name, as in `"name": "AIOS"`.
* {#s-ar5eof <arch,m-ith31r,m-smey68,m-fi6q34} When present, `spec_directories` is a non-empty array of non-empty project-relative directory patterns.
* {#s-axp77r <m-fi6q34} **Project-level legacy key name: `vsDirIgnored`.** At the project root, `vsDirIgnored` is accepted as an alias for `ignored_directories`.
* {#s-b6ub92 <m-fi6q34} **Project-level legacy key name: `vsPathRules`.** At the project root, `vsPathRules` is accepted as an alias for `rules_files`.
* {#s-bd65u8 <m-oxym3o} When present, `intent_directories` is an array of project-relative directory patterns.
  {#s-bj7aw1 <arch} `concord query --help` prints the query usage line to stdout and exits 0
  without running a query.
* {#s-bpou6q <m-musv03} The completeness summary never changes the validation exit code. `Gate: pass` means only that no blocking findings remain; it does not claim that every specification is complete or fully evidenced. The final `Gate:` line remains the command's last output line and reports the blocking result and, on refusal, its entry count.
* {#s-bpzckm <s-jhtp93,m-fi6q34} **Ignored directories.** `ignored_directories` is an array of directory
  names never read at any depth.
  {#s-bqv6fu <arch,s-jhtp93,m-fi6q34} **Rules files.** `rules_files` is optional.
  When present it is an array, possibly empty, of paths relative to the
  project root, as in `"rules_files": [ "AGENTS.md", "CLAUDE.md" ]`.
* {#s-c3vnno <m-n38bsc} `get` and `find` are utility commands for retrieving the content and source location of a Concord tag.
* {#s-c4ht17 <arch,m-u4pusr} The measurement writes under
  `tmp/spec-coverage/` at the project root, in every adopting project.
* {#s-c5mcfp <m-f9xsif,m-31dbd9} `concord init` exits 0 when setup and hook installation succeed.
* {#s-cct5nz <arch} A generated Bash coverage declaration names the source directories containing the discovered Bash implementation files.
* {#s-cggnr4 <m-n38bsc} `get` and `find` accept an id with or without its leading `#`; an unknown or ambiguous id prints a diagnostic to standard error, writes nothing to standard output and exits nonzero, while invalid arguments print usage to standard error and exit 2.
* {#s-ci3l4w <m-oxym3o} **Intent directories.** `intent_directories` is optional.
  {#s-ct2say <arch} `concord migrate --help` prints the migration usage line to stdout
  and exits 0 without dispatching a utility.
* {#s-d0kwzd <m-kq3ywd} When `concord.json` already exists, `concord init` preserves its guidance-directory declaration.
* {#s-d4cr5r <m-oxym3o} An `intent_directories` pattern follows the path syntax constraints for a `spec_directories` pattern.
  {#s-d4se09 <m-f9xsif,m-31dbd9} `concord init` exits 2 when the working directory is not an adopting project's root directory.
* {#s-dawgi9 <m-97esna} `concord validate` refuses every reported file-wide code relationship by default and refuses every implementation region without a resolving specific test-unit link by default; `--allow-file-wide` and `--allow-uncovered-code` independently disable those two additional refusals.
* {#s-dbf45f <m-x6ducn} **Inclusions refuse as root references do.** An entry of
  (13) for an inclusion (`specs/artifact-model.md`, Derived statements) naming
  an id no marker holds refuses a commit as the same entry for a root
  list's reference does.
* {#s-dbjmdg <m-n38bsc} Repeated `get` and `find` requests against unchanged files reuse their indexed content and locations without reparsing those files; `concord clean` removes this index together with the other Concord cache data.
* {#s-dohidn <m-5cyvk4,m-b2shvm} A guidance reference naming a statement id that no spec in the project holds refuses the commit.
* {#s-dsbbn8 <m-97esna} `diagnostics` is the canonical command for the project-wide relationship and checker report; `validate` is the canonical validation and gate command.
* {#s-dy2oqn <arch,m-u4pusr} Every Concord command reads the adopting project's root `concord.json`.
* {#s-dyli1g <s-jhtp93,m-fi6q34} `review_file` is the path of the review file relative to the project root.
* {#s-e2221f <m-x6ducn} **Guard lines refuse as links do.** An entry of (8) for a
  guard line (`specs/artifact-model.md`, Guard lines) naming an id no marker
  holds refuses a commit as the same entry for a link line does, and a
  stale guard line, an entry of (9), refuses as every entry of (9) does;
  an entry of (30) never refuses.
* {#s-e7c28b <m-x6ducn} `concord query --supersession <m-id>` traces a recorded motive supersession chain and names its current terminal motive (`specs/artifact-model.md`, Motive supersession query).
* {#s-e93ylr <arch,m-oxym3o} During migration, a project may keep legacy motive markers in its spec directories.
  {#s-emy98y <m-vuxnnk} The configured language reading determines the test units within each file named by `test_files`.
* {#s-ep4f5k <m-97esna} The public `clean` command accepts no arguments.
* {#s-eqmhoh <m-iuiuhc} If any requested id is unknown or ambiguous, `get` and `find` write diagnostics for the invalid ids to standard error, write no results to standard output and exit nonzero.
* {#s-esg32h <m-n38bsc} `concord find <tag>` prints exactly one project-relative source range as `<path>:L<start>-L<end>`, with inclusive line numbers; for an implementation tag or stable `#ut-` or `#it-` tag, the range is the source region or test unit identified by that tag. During migration, a uniquely resolving legacy `#t-` tag remains locatable.
* {#s-esozkg <arch,m-u4pusr} `concord init` initializes the project rooted at its working directory.
* {#s-ewt3rr <m-5cyvk4,m-b2shvm} A guidance reference whose recorded statement hash differs from the current text hash refuses the commit.
* {#s-f81o2l <s-2dc54f} When `concord init` adds `intent` or `guidance` to an existing settings file's directory declarations, it creates the corresponding project directory if it does not already exist, so the resulting settings remain valid.
* {#s-f82694 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”
* {#s-f8wslg <m-vuxnnk} **Test directories.** `test_directories` is an optional non-empty array of project-relative directories.
* {#s-fb2be8 <m-d89af7} Concord init leaves existing files under the adopting project's `intent/concord-defaults/` untouched and does not install packaged files from that directory; existing default motives remain available without being converted or removed.
* {#s-fculuf <arch} A project may declare exact source-file paths in `file_wide_relationship_exceptions` when otherwise valid file-wide links are unavoidable for a static artifact; `validate` does not refuse file-wide relationships from those paths, but diagnostics continues to report them.
* {#s-fm77yc <arch} Adding a Bash coverage declaration preserves all existing settings.
* {#s-futppm <m-97esna} Interactive-check listing, verdict recording and worklist creation remain under `query`; they track ongoing manual verification and are not project migrations.
* {#s-g4x1k4 <s-jhtp93,m-fi6q34} **No coverage declared.** When
  `spec-coverage` runs in a project whose `concord.json` holds no `coverage`,
  it prints to standard error one line saying the project declares no
  coverage.
* {#s-gh2v4k <s-jhtp93,m-fi6q34} `commands_before` is an array of shell commands run in order at the project root before the measurement runs.
* {#s-gss39b <m-f9xsif,m-31dbd9} `concord init` reports each change it makes and any remaining setup work.
* {#s-h8nkcp <arch,m-6pxcni} A malformed, unresolved or stale `@checks` reference refuses the commit.
* {#s-h8q2vp <m-x6ducn} `migrate` owns migration operations: with no subcommand it updates a legacy adoption marker; `migrate --split-parts` converts legacy part lists; `migrate link-refine ...`, `migrate test-refine ...` and `migrate link-propose ...` run link migration or refinement.
* {#s-hbihgz <arch} When `concord init` adds an inferred Bash coverage declaration to an existing `concord.json`, it reports `added Bash coverage declaration to concord.json`.
* {#s-heb3sm <m-kq3ywd} **Guidance directories.** `guidance_directories` is an optional array of project-relative directory patterns, using the same syntax and glob rules as `spec_directories`.
  {#s-hm6w7v <arch} If a listed test directory does not exist, or a listed test file is not a regular file in a configured language, the settings are invalid and the command names the path in its error.
* {#s-i0ipcw <s-jhtp93,m-fi6q34} A run's `runner` member is optional; it is `bash` for a Bash-script run and absent for the existing Jest run.
* {#s-i0n88z <s-jhtp93,m-fi6q34} **Suites.** `suites` is a non-empty array.
* {#s-idlwf3 <arch,m-la578k} **Name migration command.** `concord migrate`,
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

* {#s-ijn7io <m-fi6q34} **Project-level legacy key name: `dirs_intents`.** At the project root, `dirs_intents` is accepted as an alias for `intent_directories`.
* {#s-il6j8g <arch,m-u4pusr} A coverage measurement runs the coverage
  suites declared by the adopting project.
* {#s-iml1z7 <m-b2shvm} A link line naming a statement id that no spec in the project holds refuses the commit.
* {#s-irfhbh <m-b2shvm} A stamped root reference whose recorded statement hash differs from the current text hash refuses the commit.
* {#s-j06xe6 <arch,m-oxym3o} When `intent_directories` is absent, Concord reads no additional intent directory.
  {#s-j0dluj <m-n38bsc} `concord get <tag>` prints the full content covered by exactly one Concord tag, without the marker syntax; for an implementation tag or stable `#ut-` or `#it-` tag, it prints the source text owned by that region or test unit. During migration, a uniquely resolving legacy `#t-` tag remains retrievable with its test-unit source text.
* {#s-j1atba <m-f9xsif,m-31dbd9} `concord init` exits 1 when a conflict prevents a safe write.
* {#s-j8ahje <arch,m-u4pusr,m-ith31r} **Nothing resolves across projects.** A pointer target, a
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



* {#s-j9gjiz <s-jhtp93,m-fi6q34} Concord reads code and guidance references under the directories matched by `read_directories`.
* {#s-jhtp93 <arch,m-u4pusr} **One settings file.** An adopting project's declared
  values (What a project declares) are in one file, `concord.json` at its
  root.
* {#s-jkgs4z <m-oxym3o} When `concord init` creates `concord.json`, it declares `intent_directories: ["intent"]` and creates the `intent/` directory; when settings already exist, it preserves their intent-directory declaration.
* {#s-jmslkk <arch,m-yy30zw} **The same ruling labels.** The ruling labels
  `RULING (CEO)` and `RULING (architect)` are the labels in every adopting
  project, the CEO being the person whose words are recorded.

## What a project declares


## The settings file


* {#s-joa2po <arch} Concord expands `spec_directories` into the unique set of matching existing directories outside `ignored_directories`; each `*` matches one directory name, and overlapping patterns include a directory only once.
  {#s-jp5vdm <m-fi6q34} **Project-level legacy key name: `vaSuite`.** At the project root, `vaSuite` is accepted as an alias for `suites`.
* {#s-jrmhcf <arch,m-u4pusr} Concord resolves project paths relative to the adopting project's root.
* {#s-k17i03 <s-jhtp93,m-fi6q34} Every suite has a `directories` property whose value is a non-empty array of project-relative directory paths, as in `{ "name": "web", "directories": [ "packages/web-client/test" ] }`.
* {#s-k278ub <arch} A generated Bash coverage declaration has one Bash coverage run for each configured suite directory containing a Bash test.
* {#s-k77gwh <arch,m-u4pusr} A failing command before
  the runs ends the measurement as a suite that fails to run does.
  {#s-k91bzm <m-x6ducn} **Nothing beside it.** `concord validate` accepts only its documented validation options; malformed combinations print usage to stderr and exit 2.
* {#s-kjbai1 <s-jhtp93,m-fi6q34} **Coverage.** `coverage` is optional.
* {#s-kjlp5v <m-fs0ztp} `review-content` is a utility command that queues agent review of specification-statement granularity and motive self-containment (`specs/content-review.md`).
* {#s-l2jw03 <arch,m-u4pusr} Concord reports project paths relative to the adopting project's root.
* {#s-lnueks <arch,m-6pxcni} A malformed, unresolved or stale `@tested-by` reference refuses the commit.
* {#s-lu8ks3 <m-fi6q34} **Project-level legacy key name: `vsDirRead`.** At the project root, `vsDirRead` is accepted as an alias for `read_directories`.
* {#s-lvs6lm <arch} When `spec_directories` is absent and the root `specs` directory does not exist, the project has no specs and no Concord command fails or reports invalid settings for that absence.
* {#s-m4jorm <arch,m-p5u7hb} Each adopting project has its own
  worklist page at its own address.
* {#s-mlemao <m-97esna} `validate --allow-uncovered-code` permits implementation regions without a specific test-unit link while checking all other validation rules; combining it with `--allow-file-wide` is valid.
* {#s-mrxt8t <m-f75zwe} **No named cases.** No spec of an adopting project lists
  required test names, under a `## Required cases` heading or after a
  `REQUIRED —` mark; every property a test must hold is a coded statement,
  and a test shows what it proves only by its link lines.
* {#s-n67sod <arch,m-oxym3o} Motive marker ids in spec and intent directories share one project-wide namespace.
* {#s-n7g8m3 <s-jhtp93,m-fi6q34} A run's `directory` is relative to the project root and names the directory from which that run starts.
* {#s-n7ky2n <arch,m-yy30zw,m-ith31r,m-smey68,m-fi6q34} **A project's spec directories.** In every
  adopting project, its own specs are the `.md` files at any depth under the
  project-root directories matched by its `spec_directories` setting, which
  defaults to `["specs"]`, excluding files beneath a descendant project root
  that has its own `concord.json`. A project may declare several local spec
  roots; its owner paths, pointer targets and spec paths stay relative to that
  project's root. Independently configured child projects remain separate and
  are discovered only by project-collection pointers.
* {#s-nd0f73 <arch,s-jhtp93,m-fi6q34} No path in `rules_files` names the project's observations file.
* {#s-nl7dsj <m-97esna} `clean` removes only the current project's Concord parsing cache and reports success even when no cache exists.
* {#s-np5ty8 <m-fi6q34} **Conflicting key aliases.** A JSON object that holds
  both a canonical key and its legacy alias for the same value is invalid,
  even when their values are equal. This rule applies at the project root,
  within suite objects, within `coverage` and within run objects. The command
  prints `concord.json: <canonical-path> conflicts with legacy key <legacy-path>`
  to stderr, exits 2 and acts on nothing.
* {#s-ns244i <m-n38bsc} `get` and `find` use a persistent tag index rather than building the full Concord relationship report for each request; the index maps each tag to its content and source range.
* {#s-nst7o0 <m-oxym3o} In an `intent_directories` pattern, `*` matches one directory name.
  {#s-nw4u9n <m-b2shvm} **A stale citation anywhere.** A commit of an adopting
  project is refused while any link line in any of its tests records a hash
  that differs from the current text hash of the statement it cites.
* {#s-o2x8cs <m-x6ducn} `concord validate` refuses each checker entry in its global refusal registry and each finding selected by validation-specific policies.
* {#s-o37apk <arch,m-u4pusr} A coverage measurement reads the adopting
  project's declared review file when it classifies source regions.
* {#s-od2axj <s-zstgty} `file_wide_relationship_exceptions` is an optional, non-empty array of project-relative source-file paths.
* {#s-oezcv3 <m-f9xsif,m-31dbd9} `concord init` exits 2 when it receives arguments.
* {#s-ofpack <m-97esna} **The canonical gate.** `concord validate` is the commit gate. It runs the whole-project checker and refuses the commit when any ordinary refusing entry or any strict validation entry remains.
* {#s-oivfjt <arch,m-6pxcni} A statement with no implementation link refuses the commit when its spec is complete, unless it carries the `not-yet-implemented` flag.
* {#s-ol2dmr <arch,m-r3llz8} An interactive check with no resolving `@checks` reference refuses the commit.
* {#s-omxrw6 <s-jhtp93,m-fi6q34} No two suites have the same `name`.
* {#s-p0hy2x <arch} Every configured file or directory path, including each `test_directories` or `test_files` entry, is relative to the project root and must not be absolute or escape the root through a `..` path segment.
* {#s-p0iqya <m-97esna} `query` is the canonical entry point for targeted map lookups.
* {#s-ppyrc4 <arch,m-la578k} **Legacy adoption lines.** `concord init`
  recognizes as legacy markers a standalone line of the former adoption form
  `Read @<path>/AGENTS.md before any other work; this project uses ConcordSTC.`
  and the former opt-out line `This project does not use ConcordSTC.`. When
  either is the only adoption marker, `init` replaces it with the current
  adoption line. A file containing multiple adoption markers or a hand-written
  marker is reported as conflicting and left unchanged.
* {#s-pwo03p <arch,s-jhtp93,m-smey68,m-fi6q34} **Observations file.** `observations_file` is optional. When present, it names the project's observations file, as in `"observations_file": "observations.md"`.
* {#s-q4m1x7 <s-6r8ua1} When no active specification statements exist, initialization establishes an empty integrity baseline so the validation gate can run.
* {#s-q7nlcz <s-jhtp93,m-fi6q34} A present `coverage` object has a required `runs` member containing a non-empty array of measurement runs.
* {#s-qfibyy <m-fi6q34} **Suite legacy key names.** Within a suite object,
  `sName` and `vsDir` are accepted as aliases for `name` and `directories`,
  respectively.
* {#s-qfk1yl <m-31dbd9} **Generated settings.** When `concord.json` is absent, `concord init` writes a valid settings file using the project name from `package.json` or the root directory name, the selected test location in both `test_directories` and the generated suite's `directories` (preferring an existing `test` directory, then `tests`; otherwise creating `test/` when that path is unoccupied, or using `.` when it is occupied by a non-directory), the languages it finds among configured language readers (defaulting to `javascript` when it finds none), the project root as the read directory, and standard ignored directories. It does not replace an existing settings file with these defaults.
* {#s-qrfqw2 <m-fi6q34} **Coverage legacy key names.** Within the
  `coverage` object, `vaRun`, `vsCommandBefore`, `vsDirSource` and
  `sPathReview` are accepted as aliases for `runs`, `commands_before`,
  `source_directories` and `review_file`, respectively.
* {#s-qwhv92 <arch} `link-refine` remains a compatibility alias for `migrate link-refine` (`specs/link-refinement.md`).
* {#s-r3wxe7 <m-x6ducn} **What the gate reads.** `concord validate` reads the files a run with no argument reads, as they stand on disk when it runs, not the content staged for the commit, and writes nothing.
* {#s-rapf8f <arch,m-yy30zw} **One hash, one id form.** Every checker computes a
  line's hash as The text hash gives it and mints ids as Assigning ids gives
  it, so a hash recorded in one adopting project means what it means in
  every other, and one set of fixture cases checks every checker.
* {#s-rb92h1 <m-31dbd9} If hook installation refuses because the validation gate fails, `concord init` reports the gate output as an error.
* {#s-rdpdbw <m-fi6q34} **Project-level legacy key name: `dirs_guidance`.** At the project root, `dirs_guidance` is accepted as an alias for `guidance_directories`.
* {#s-re769l <s-jhtp93,m-fi6q34} **Read directories.** `read_directories` is an array.
* {#s-rkd937 <arch,m-2794qp} **The gate's output.** `concord validate` prints to stdout each refusing entry once, as one line opening with the entry's list number in parentheses and a space, then the entry as its list names it, the lines ordered by list number, then by file or spec path, then by line number. 
* {#s-s3xpz5 <m-31dbd9} **Build commands.** `concord init` adds `validate` and `spec-coverage` commands to `package.json` when it is the project's build file, or adds equivalent targets to a new `Makefile` when no supported build file exists. It preserves unrelated fields and commands, and never replaces an existing command that does not already invoke the matching Concord utility; it reports that conflict and exits 1.
* {#s-sd2ek1 <arch,m-6pxcni} A malformed, unresolved or stale `@implements` reference refuses the commit.
* {#s-se5t5i <m-fi6q34} **Project-level legacy key name: `sName`.** At the project root, `sName` is accepted as an alias for `name`.
* {#s-se75my <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern without `*` must name an existing directory.
* {#s-sj3jyi <m-kq3ywd} When `guidance_directories` is absent, no additional guidance directory is read.
  {#s-sniy4u <arch,s-jhtp93,m-jz8p3b,m-fi6q34} Each `languages` entry is one of `javascript`, `typescript`, `css`, `html`, `rust` or `bash`, naming a reading defined in Language readings.
* {#s-ssquhw <arch,m-f9xsif} **Master command.** Expose one npm executable, `concord`.
  Invoke every Concord utility through it as `concord <utility> <arguments>`;
  for example, `concord validate`, `concord diagnostics`, `concord spec-coverage --report`,
  `concord agents-sync` and `concord concord-hook install`. The utility
  command and its arguments retain the behavior specified for the underlying
  command.
* {#s-sywry8 <arch,m-u4pusr} **Coverage by declaration.** A measurement
  executes the adopting project's declared commands before running its
  coverage suites.
* {#s-t99cvq <arch,m-f9xsif} **npm package.** Publish Concord as the public npm package
  `@debonet/concord`, installable globally with `npm install --global
  @debonet/concord`.
* {#s-tafb01 <m-fi6q34} A legacy-key warning has the form `concord.json: <legacy-path> is deprecated; use <canonical-path> (see specs/concord-process.md#the-settings-file)`.
* {#s-tc24wl <arch} When `spec_directories` is absent, the project's spec directory defaults to `specs`, whether or not that directory exists.
  {#s-tlkzzq <s-1u8bef,m-2794qp} **Only those.** An entry not named in The
  refusing entries, of any list, never changes the gate's exit code and is
  not printed by it.
* {#s-tlwlzr <m-vuxnnk} A file in a test discovery directory is discovered when its configured language reading recognizes it as a test file.
* {#s-toyshz <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern with `*` may match no directory.
* {#s-tyykqo <m-31dbd9} **Adoption line.** `concord init` writes the canonical standalone Concord adoption line to the root `AGENTS.md`, creating the file if needed.
* {#s-u88ict <arch,m-2794qp} When the gate exits 1, its last line on stdout is `Gate: refused, <n> entries`, where `<n>` is the number of refusal-entry lines above it.
* {#s-ualukl <arch,m-f9xsif,m-31dbd9} **Project initialization.** `concord init` accepts no arguments and runs from a project root directory.
* {#s-ucd6ya <m-vuxnnk} When `test_directories` is present, Concord uses its entries instead of suite `directories` to discover test files; when it is absent, suite directories are used.
* {#s-uimvpd <arch} When `concord init` finds Bash test scripts and Bash source files and the project has no coverage declaration, it adds a Bash coverage declaration.
* {#s-ulp42m <m-fi6q34} **Legacy key warning.** Every occurrence of an accepted legacy key emits exactly one warning line to standard error.
* {#s-unp9g6 <m-msemdh} Version `1` means every existing implementation group has had its current `#im-` identity materialized.
* {#s-usekkl <s-jhtp93,m-fi6q34} Every `suites` entry is an object.
* {#s-v7vm5p <m-kq3ywd} Marker ids share one project-wide namespace across spec, intent and guidance directories.
* {#s-v91yy7 <m-fi6q34} **Project-level legacy key name: `aCoverage`.** At the project root, `aCoverage` is accepted as an alias for `coverage`.
* {#s-vd8n2c <s-6r8ua1} If remap cannot establish the integrity baseline, `concord init` reports the remap failure, exits 1, and does not attempt hook installation.
* {#s-vgzlxu <m-iuiuhc} Each `get` result begins with a line containing the canonical `#<id>`, followed by that tag's content and a blank separator; each `find` result is one line containing `#<id> <path>:L<start>-L<end>`.
* {#s-vl53fd <m-3xe0af} `diagnostics` accepts no arguments for the complete project-wide relationship and checker report, or one spec path for that spec's report; it does not accept query, migration or gate options.
* {#s-w8oal2 <m-b2shvm} A root reference naming an id that no spec in the project holds refuses the commit.
* {#s-waf6ar <arch,m-ith31r,m-smey68,m-fi6q34} **Spec directories.** `spec_directories` is an optional member of the
  project's root `concord.json`.
* {#s-we8aly <m-97esna} `validate` is the canonical whole-project checker and commit gate.
* {#s-wenl9f <arch,s-jhtp93,m-jz8p3b,m-fi6q34} **Languages.** `languages` is a non-empty array.
* {#s-wfarvc <m-fi6q34} **Run legacy key names.** Within each coverage run,
  `sName`, `sDirRun` and `sRunner` are accepted as aliases for `name`,
  `directory` and `runner`, respectively.
* {#s-wm74ag <m-vuxnnk} **Explicit test files.** `test_files` is an optional array, possibly empty, of exact project-relative paths.
* {#s-wu6tv6 <s-jhtp93,m-fi6q34} **Record file.** `record_file` is the path of the record
  file for hand-check verdicts, relative to the project root.
* {#s-wz50rh <s-zstgty} Every member that this section does not mark optional is required in that object.
* {#s-x77vur <m-97esna} `validate` requires every Concord reference to resolve and be current, every implementation region to have at least one specific stable test-unit link, and every code relationship to use source-region scope.
* {#s-y64nb6 <s-jhtp93} **Schema problem location.** When a JSON object has a missing, invalid or unknown member, the settings parser's problem identifies the offending member or path.
* {#s-y7klju <m-2794qp,m-u4pusr} `agents-sync`, `concord-hook`, `query`, `diagnostics`, `migrate` and `spec-coverage` are utility commands.
* {#s-yajaf7 <m-97esna} Interactive-check actions are available through `query`.
* {#s-ydk97y <arch,m-6pxcni} An implementation region with no unit-test link refuses the commit when it implements a statement in a complete spec.
* {#s-yir92r <m-fi6q34} **Project-level legacy key name: `sPathObservations`.** At the project root, `sPathObservations` is accepted as an alias for `observations_file`.
* {#s-yjs8mx <m-fi6q34} **Project-level legacy key name: `dirs_specs`.** At the project root, `dirs_specs` is accepted as an alias for `spec_directories`.
* {#s-yk5sse <m-39ylta} The public command for conflict detection is `find-conflicts`; Concord does not expose a `spec-conflicts` command.
* {#s-ykjtns <s-zstgty} `diagnostics` continues to report file-wide code relationships from files listed in `file_wide_relationship_exceptions`.
* {#s-z1scq2 <m-n38bsc} `concord get --help` and `concord find --help` each print that command's usage to standard output and exit 0 without reading the project index.
* {#s-z2z2j1 <s-jhtp93} **Invalid root problem.** When valid JSON in `concord.json` is not one object, the settings parser returns the problem `concord.json is not one JSON object`.
* {#s-z5kxid <s-zstgty} Each `file_wide_relationship_exceptions` path is exact and contains no `*` wildcard.
* {#s-z95m3j <m-kq3ywd} When `concord init` creates `concord.json`, it creates `guidance/`.
* {#s-zar0m0 <m-fi6q34} **Project-level legacy key name: `vsLanguage`.** At the project root, `vsLanguage` is accepted as an alias for `languages`.
* {#s-znxg52 <s-jhtp93} **Missing settings file diagnostic.** When `concord.json` is missing or unreadable, the settings reader returns a diagnostic that names the file.
* {#s-zstgty <s-jhtp93} **One JSON object.** `concord.json` holds exactly one JSON object.
  {#s-zupjie <s-jhtp93,m-fi6q34} A path segment `*` in `read_directories` stands for every
  directory at that place, so `packages/*` names each directory directly
  under `packages`.


{#s-hwxj1z <m-cef4cf} `concord diagnostics` reports test-unit counts and cross-module integration-test relationships using the accepted directory-root module map when one exists; it does not infer module ownership from shared artifact links.




* {#s-3jeh04 <arch,m-itacmk} `concord validate` refuses every `#ut-` unit test that does not identify exactly one implementation region in exactly one inferred module. It permits `#it-` integration tests to link to multiple implementation regions and modules, while reporting their cross-module span separately from unit-test coverage.
