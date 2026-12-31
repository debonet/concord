# Concord Process

Statement ids: complete


* {#s-si50ho <m-gw0qm6} When a project command cannot run because the root `concord.json` is absent, its diagnostic says the project is not initialized, gives `concord init` as the exact next command, briefly explains that initialization creates the project settings and baseline integration, and tells the user to review reported conflicts or failures; the command exits 2 and does not initialize the project.
* {#s-05w2v7 <arch,s-jhtp93,m-smey68,m-fi6q34} An `observations_file` path must be outside every matched spec, intent and guidance directory.
  * {#s-0h4a2x <s-zstgty} Each path in `file_wide_relationship_exceptions` names an existing regular file.
* {#s-0w4rbg <arch} A project that declares none has no rules files.
* {#s-1ndqsv <m-msemdh} `implementation_identity_version` is an optional positive integer migration marker.
* {#s-1okgj5 <m-msemdh} The supported `implementation_identity_version` is `1`.
* {#s-1rrgwe <m-fi6q34} **Project-level legacy key name: `sPathRecord`.** At the project root, `sPathRecord` is accepted as an alias for `record_file`.
* {#s-2fs4an <arch} A command that acts on a project, run where no
  `concord.json` is found, prints a line naming the missing file to stderr.
* {#s-36656r <m-fi6q34} A legacy-key warning does not make the settings invalid or change the command's result.
{#s-3zm4so <s-jhtp93,m-fi6q34} Each measurement run is an object with `name` and `directory` members.
* {#s-4al561 <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern may not contain a backslash; `*` is allowed only as a complete path segment and matches one directory name. Absolute paths and `..` segments are invalid under the common configured-path rule.
* {#s-4cw7ps <m-msemdh} Concord preserves `implementation_identity_version` when reading or writing other settings.
* {#s-4e02kl <m-vuxnnk} The path values `.` and `./` in `test_directories` denote the project root.
* {#s-56dxwc <s-jhtp93,m-fi6q34} Every suite has a `name` property whose value is a non-empty string.
* {#s-599efd <m-x6ducn} **Where code references are read.** Guidance,
  implementation, test-file and hand-check references are read in every
  implementation file under `read_directories`, outside ignored directories; comment
  recognition and content hashes follow the file's language reading, or the
  sidecar rules (`specs/artifact-markers.md`, Sidecar files).
* {#s-5c8nup <m-vuxnnk} Each file named by `test_files` is read as a test file even when its location or name does not meet the configured language reading's normal test-file discovery rules.
* {#s-62b8ec <m-f75zwe,m-1irlik} **Names carry nothing.** The checker reads no case id
  and no proof meaning in a test's name: it reports no id as untested and
  no test name as an orphan, in a test file of any language. A test's proof
  links come from the resolving `@proves` groups whose source regions overlap it.

## Guarding a proof


## Linking an absence


## What stops a commit

* {#s-174d2d <m-9f4e1c} Every active specification statement has valid provenance: a recorded motive root or an explicit `arch` root; motive supersession links resolve and contain no cycle.
* {#s-6kb9rp <s-jhtp93,m-fi6q34} When present, `coverage` is an object.
* {#s-6qvfw8 <s-jhtp93} **Invalid JSON problem.** When `concord.json` is not valid JSON, the settings parser returns the problem `concord.json is not one JSON object`.
{#s-76vj6d <m-vuxnnk} A file named by both `test_files` and a test directory is read once.
* {#s-7wugmz <s-jhtp93,m-fi6q34} `source_directories` names the source in scope, with `*` interpreted as in `read_directories`.
* {#s-c8n4kp <arch} The optional `coverage.excluded_source_files` member is an array of unique exact project-relative source paths; excluded files remain in Concord's index and all non-coverage validation, and the coverage report lists them.
* {#s-5z7ahn <m-k8p3qv} The optional `coverage.environment_variables` member is an array of unique, non-empty environment variable names; each named variable's value participates in the incremental test and coverage environment fingerprint.
* {#s-8e3cfe <m-x6ducn} A pointer target outside the spec set refuses the commit unless it is a valid project-collection target (`specs/artifact-markers.md`, Pointers); a malformed collection target refuses the commit as any malformed pointer target does.
* {#s-am7qu4 <s-jhtp93,m-fi6q34} **Name.** `name` is a non-empty string, the project's
  name, as in `"name": "AIOS"`.
* {#s-ar5eof <arch,m-ith31r,m-smey68,m-fi6q34} When present, `spec_directories` is a non-empty array of non-empty project-relative directory patterns.
* {#s-axp77r <m-fi6q34} **Project-level legacy key name: `vsDirIgnored`.** At the project root, `vsDirIgnored` is accepted as an alias for `ignored_directories`.
* {#s-b6ub92 <m-fi6q34} **Project-level legacy key name: `vsPathRules`.** At the project root, `vsPathRules` is accepted as an alias for `rules_files`.
* {#s-bd65u8 <m-oxym3o} When present, `intent_directories` is an array of project-relative directory patterns.
* {#s-dohidn <m-5cyvk4,m-b2shvm} A guidance reference naming a statement id that no spec in the project holds refuses the commit.
{#s-bqv6fu <arch,s-jhtp93,m-fi6q34} **Rules files.** `rules_files` is optional.
  When present it is an array, possibly empty, of paths relative to the
  project root, as in `"rules_files": [ "AGENTS.md", "CLAUDE.md" ]`.
* {#s-ci3l4w <m-oxym3o} **Intent directories.** `intent_directories` is optional.
* {#s-d4cr5r <m-oxym3o} An `intent_directories` pattern follows the path syntax constraints for a `spec_directories` pattern.
* {#s-parcfg <m-modpar} `module_parent_directories` is an optional non-empty array of project-relative directory paths; when absent, its value is `["modules"]`.
* {#s-parsaf <m-modpar} Every `module_parent_directories` entry is a unique, non-empty project-relative directory path beneath the project root and contains neither an absolute path nor a `.` or `..` segment; any existing path component must be a directory that resolves within the project root, and an unsafe or duplicate entry makes `concord.json` invalid and identifies that entry.
  * {#s-dy2oqn <arch,m-u4pusr} Every Concord command reads the adopting project's root `concord.json`.
* {#s-dyli1g <s-jhtp93,m-fi6q34} `review_file` is the path of the review file relative to the project root.
* {#s-ewt3rr <m-5cyvk4,m-b2shvm} A guidance reference whose recorded statement hash differs from the current text hash refuses the commit.
{#s-emy98y <m-vuxnnk} The configured language reading determines the test units within each file named by `test_files`.
* {#s-f8wslg <m-vuxnnk} **Test directories.** `test_directories` is an optional non-empty array of project-relative directories.
* {#s-gh2v4k <s-jhtp93,m-fi6q34} `commands_before` is an array of shell commands run in order at the project root before the measurement runs.
{#s-hm6w7v <arch} If a listed test directory does not exist, or a listed test file is not a regular file in a configured language, the settings are invalid and the command names the path in its error.
* {#s-pyrun1 <m-py6cv1} A coverage run's optional `runner` value is `bash` for a Bash-script suite or `pytest` for a Python suite; when omitted, Concord uses the existing Jest runner.
* {#s-i0n88z <s-jhtp93,m-fi6q34} **Suites.** `suites` is a non-empty array.
* {#s-ijn7io <m-fi6q34} **Project-level legacy key name: `dirs_intents`.** At the project root, `dirs_intents` is accepted as an alias for `intent_directories`.
* {#s-iml1z7 <m-b2shvm} A link line naming a statement id that no spec in the project holds refuses the commit.
* {#s-j06xe6 <arch,m-oxym3o} When `intent_directories` is absent, Concord reads no additional intent directory.
* {#s-auk0fv <m-sirx20} **Nothing resolves across projects.** A pointer target, a
  root, a test link, an implementation reference, a test-file reference,
  a hand-check reference and a guidance reference resolve only within the
  project whose files hold them. A project-collection target only discovers
  child spec paths; it does not resolve their markers or merge their maps,
  and each child project is checked from its own root. An adopting project
  cites a rule of Concord's in prose by its package-relative path under
  `specs/`; a line of an adopting project whose rule is Concord's own lives
  in Concord's specifications, without resolving across project boundaries.

## Changing Concord




## Agent instructions



* {#s-j9gjiz <s-jhtp93,m-fi6q34} Concord reads code and guidance references under the directories matched by `read_directories`.
{#s-jp5vdm <m-fi6q34} **Project-level legacy key name: `vaSuite`.** At the project root, `vaSuite` is accepted as an alias for `suites`.
* {#s-jrmhcf <arch,m-u4pusr} Concord resolves project paths relative to the adopting project's root.
* {#s-k17i03 <s-jhtp93,m-fi6q34} Every suite has a `directories` property whose value is a non-empty array of project-relative directory paths, as in `{ "name": "web", "directories": [ "packages/web-client/test" ] }`.
* {#s-kjbai1 <s-jhtp93,m-fi6q34} **Coverage.** `coverage` is optional.
* {#s-l2jw03 <arch,m-u4pusr} Concord reports project paths relative to the adopting project's root.
* {#s-lnueks <arch,m-6pxcni} A malformed, unresolved or stale `@tested-by` reference refuses the commit.
* {#s-lu8ks3 <m-fi6q34} **Project-level legacy key name: `vsDirRead`.** At the project root, `vsDirRead` is accepted as an alias for `read_directories`.
* {#s-lvs6lm <arch} When `spec_directories` is absent and the root `specs` directory does not exist, the project has no specs and no Concord command fails or reports invalid settings for that absence.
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
{#s-nw4u9n <m-b2shvm} **A stale citation anywhere.** A commit of an adopting
  project is refused while any link line in any of its tests records a hash
  that differs from the current text hash of the statement it cites.
* {#s-od2axj <s-zstgty} `file_wide_relationship_exceptions` is an optional, non-empty array of project-relative source-file paths.
* {#s-omxrw6 <s-jhtp93,m-fi6q34} No two suites have the same `name`.
* {#s-p0hy2x <arch} Every configured file or directory path, including each `test_directories` or `test_files` entry, is relative to the project root and must not be absolute or escape the root through a `..` path segment.
* {#s-pwo03p <arch,s-jhtp93,m-smey68,m-fi6q34} **Observations file.** `observations_file` is optional. When present, it names the project's observations file, as in `"observations_file": "observations.md"`.
* {#s-q7nlcz <s-jhtp93,m-fi6q34} A present `coverage` object has a required `runs` member containing a non-empty array of measurement runs.
* {#s-qfibyy <m-fi6q34} **Suite legacy key names.** Within a suite object,
  `sName` and `vsDir` are accepted as aliases for `name` and `directories`,
  respectively.
* {#s-qrfqw2 <m-fi6q34} **Coverage legacy key names.** Within the
  `coverage` object, `vaRun`, `vsCommandBefore`, `vsDirSource` and
  `sPathReview` are accepted as aliases for `runs`, `commands_before`,
  `source_directories` and `review_file`, respectively.
* {#s-rdpdbw <m-fi6q34} **Project-level legacy key name: `dirs_guidance`.** At the project root, `dirs_guidance` is accepted as an alias for `guidance_directories`.
* {#s-re769l <s-jhtp93,m-fi6q34} **Read directories.** `read_directories` is an array.
* {#s-sd2ek1 <arch,m-6pxcni} A malformed, unresolved or stale `@implements` reference refuses the commit.
* {#s-se5t5i <m-fi6q34} **Project-level legacy key name: `sName`.** At the project root, `sName` is accepted as an alias for `name`.
* {#s-se75my <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern without `*` must name an existing directory.
{#s-v8p2yk <arch,s-jhtp93,m-jz8p3b,m-fi6q34,m-qx8v2p} Each `languages` entry is one of `javascript`, `typescript`, `css`, `html`, `rust`, `bash` or `python`, naming a reading defined in Language readings.
* {#s-tafb01 <m-fi6q34} A legacy-key warning has the form `concord.json: <legacy-path> is deprecated; use <canonical-path> (see specs/concord-process.md#the-settings-file)`.
* {#s-tc24wl <arch} When `spec_directories` is absent, the project's spec directory defaults to `specs`, whether or not that directory exists.
  * {#s-tlwlzr <m-vuxnnk} A file in a test discovery directory is discovered when its configured language reading recognizes it as a test file.
* {#s-toyshz <arch,m-ith31r,m-smey68,m-fi6q34} A `spec_directories` pattern with `*` may match no directory.
* {#s-ucd6ya <m-vuxnnk} When `test_directories` is present, Concord uses its entries instead of suite `directories` to discover test files; when it is absent, suite directories are used.
* {#s-ulp42m <m-fi6q34} **Legacy key warning.** Every occurrence of an accepted legacy key emits exactly one warning line to standard error.
* {#s-usekkl <s-jhtp93,m-fi6q34} Every `suites` entry is an object.
* {#s-v7vm5p <m-kq3ywd} Marker ids share one project-wide namespace across spec, intent and guidance directories.
* {#s-v91yy7 <m-fi6q34} **Project-level legacy key name: `aCoverage`.** At the project root, `aCoverage` is accepted as an alias for `coverage`.
* {#s-waf6ar <arch,m-ith31r,m-smey68,m-fi6q34} **Spec directories.** `spec_directories` is an optional member of the
  project's root `concord.json`.
* {#s-wenl9f <arch,s-jhtp93,m-jz8p3b,m-fi6q34} **Languages.** `languages` is a non-empty array.
* {#s-wfarvc <m-fi6q34} **Run legacy key names.** Within each coverage run,
  `sName`, `sDirRun` and `sRunner` are accepted as aliases for `name`,
  `directory` and `runner`, respectively.
* {#s-wm74ag <m-vuxnnk} **Explicit test files.** `test_files` is an optional array, possibly empty, of exact project-relative paths.
* {#s-wu6tv6 <s-jhtp93,m-fi6q34} **Record file.** `record_file` is the path of the record
  file for hand-check verdicts, relative to the project root.
* {#s-wz50rh <s-zstgty} Every member that this section does not mark optional is required in that object.
* {#s-y64nb6 <s-jhtp93} **Schema problem location.** When a JSON object has a missing, invalid or unknown member, the settings parser's problem identifies the offending member or path.
* {#s-yir92r <m-fi6q34} **Project-level legacy key name: `sPathObservations`.** At the project root, `sPathObservations` is accepted as an alias for `observations_file`.
* {#s-yjs8mx <m-fi6q34} **Project-level legacy key name: `dirs_specs`.** At the project root, `dirs_specs` is accepted as an alias for `spec_directories`.
* {#s-z2z2j1 <s-jhtp93} **Invalid root problem.** When valid JSON in `concord.json` is not one object, the settings parser returns the problem `concord.json is not one JSON object`.
* {#s-z5kxid <s-zstgty} Each `file_wide_relationship_exceptions` path is exact and contains no `*` wildcard.
* {#s-zar0m0 <m-fi6q34} **Project-level legacy key name: `vsLanguage`.** At the project root, `vsLanguage` is accepted as an alias for `languages`.
* {#s-znxg52 <s-jhtp93} **Missing settings file diagnostic.** When `concord.json` is missing or unreadable, the settings reader returns a diagnostic that names the file.
{#s-zupjie <s-jhtp93,m-fi6q34} A path segment `*` in `read_directories` stands for every
  directory at that place, so `packages/*` names each directory directly
  under `packages`.


* {#s-3wexx9 <arch,m-oxym3o} Concord reads Markdown files under each configured intent directory for motive (`m`) markers.
  * {#s-73dkbo <m-kq3ywd} A project may keep legacy guidance markers in its spec directories while migrating.
  {#s-7416wc <m-kq3ywd} Concord reads Markdown files under configured guidance directories for guidance (`g`) markers.
    * {#s-bpzckm <s-jhtp93,m-fi6q34} **Ignored directories.** `ignored_directories` is an array of directory
  names never read at any depth.
  * {#s-e93ylr <arch,m-oxym3o} During migration, a project may keep legacy motive markers in its spec directories.
  * {#s-heb3sm <m-kq3ywd} **Guidance directories.** `guidance_directories` is an optional array of project-relative directory patterns, using the same syntax and glob rules as `spec_directories`.
  * {#s-joa2po <arch} Concord expands `spec_directories` into the unique set of matching existing directories outside `ignored_directories`; each `*` matches one directory name, and overlapping patterns include a directory only once.
  * {#s-nst7o0 <m-oxym3o} In an `intent_directories` pattern, `*` matches one directory name.
  * {#s-sj3jyi <m-kq3ywd} When `guidance_directories` is absent, no additional guidance directory is read.
  * {#s-zstgty <s-jhtp93} **One JSON object.** `concord.json` holds exactly one JSON object.
