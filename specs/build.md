# Build, Layout, and Run

Statement ids: complete



Define Concord's toolchain, layout, dependencies and the named commands
every fixer invokes; no fixer runs `node`, `jest` or an ad-hoc pipeline
outside these.




```
~/@concord
  package.json               scripts, dependencies, jest configuration
  package-lock.json          committed
  README.md
  AGENTS.md                  the shared instructions for every coding agent
                             (specs/concord-process.md, Agent instructions)
  roles/                     each role's text and tool-specific metadata
  skills/                    optional project-local skill for supported agents
  .githooks/pre-commit       Concord's own pre-commit hook
                             (specs/concord-hook.md)
  concord.json               Concord's own declared values: Concord is
                             linked by itself (specs/concord-process.md)
  observations.md            Concord's observations
                             (specs/observations.md)
  spec-coverage-review.md    classified uncovered code of Concord's own
                             (specs/spec-coverage.md)
  bin/                       the concord entry point and utility commands:
                             validate, remap, clean, diagnostics, spec-coverage,
                             find-conflicts,
                             review-content,
                             agents-sync, concord-hook, context, tree,
                             link-propose, link-refine,
                             concord-init, concord-migrate
  scripts/                   the modules behind the commands, and the
                             worklist page template
  specs/                     Concord's specs
  test/                      Concord's jest tests
  tmp/                       scratch and fixture trees (gitignored)
```


## The commands

* {#s-4pyvbb <arch,m-f9xsif@e917ff9} The `concord` entry point dispatches utility names and arguments
  to their respective commands, preserving the caller's working directory
  and exit status. Users invoke utilities as `concord <utility> <arguments>`.
* {#s-uisfob <m-97esna@265db3e,m-xaxdow@2c52697} The `concord` entry point dispatches `validate`, `remap`, `clean` and `find-conflicts` to the checker, assignment, cache and conflict-detection implementations; `reamp` remains a deprecated compatibility alias for `remap`.
* {#s-jrxz5t <m-3xe0af@a486502} The `concord diagnostics` command prints the complete project-wide relationship and checker report, or a report for one spec path; it does not accept query or gate options.
* {#s-47x7b3 <m-3xe0af@a486502} The deprecated `concord spec-map` compatibility command is hidden from normal help and agent workflows.
* {#s-nlzrlr <m-3xe0af@a486502} Invoking the deprecated `concord spec-map` compatibility command prints a warning directing callers to the canonical command.
* {#s-j4s48g <m-b4h874@e33f978} The deprecated `spec-map` compatibility command is supported through 2027-01-11, translates legacy options as defined in `specs/spec-map-programs.md`, and is removed from releases dated 2027-01-12 or later.
* {#s-0scrxa <arch,m-la578k@404c7f8} `concord migrate` dispatches to the project-name migration
  utility specified in `specs/concord-process.md`, preserving its working
  directory, standard streams and exit status.
* {#s-xrmdr0 <arch,m-count1@564cabd} With no mode option, `concord find-conflicts` reports the eligible candidate count.
* {#s-4we0bz <arch,m-count1@564cabd} Candidate details in the report are printed only in `--human` mode.
* {#s-0e4cgz <arch,m-count1@564cabd} `concord find-conflicts --count` prints the eligible candidate count.
* {#s-l6tk8o <arch,m-count1@564cabd} `concord find-conflicts --nextreview` atomically timestamps and returns one candidate with `remaining_count`.
* {#s-ij58ip <arch,m-count1@564cabd} `--since <duration>` selects the cooldown for `--count` and `--nextreview`.
* {#s-xno68n <arch,m-count1@564cabd} `concord find-conflicts --nextopen` returns an open candidate.
* {#s-58tw54 <arch,m-count1@564cabd} `concord find-conflicts --mark <id> <status>` updates a candidate's review status and timestamp as specified by `specs/spec-conflicts.md`.
* {#s-d7r8mf <m-fs0ztp@06ec497} The `concord` entry point dispatches `review-content` to the content-review queue specified in `specs/content-review.md`.
* {#s-wq42my <m-yzk3ge@48080f7} `concord context` dispatches to the context builder specified in `specs/context.md`, preserving its working directory, standard streams and exit status.
* {#s-nur3h4 <arch,m-f9xsif@e917ff9} The published npm package exposes only the `concord`
  executable; utility files in `bin/` are implementation entry points, not
  separately installed npm commands.
  {#s-3y9yt4 <arch} The worklist-page template uses the companion JavaScript source
  `scripts/worklist-page-script.js`; Concord embeds that source when it writes
  the self-contained HTML page.
* {#s-zrgt7e <arch} A command resolves every npm module it loads from Concord's
  own dependencies, except that `spec-coverage` starts each declared jest
  run with the `jest` its run directory resolves, so the adopting project's
  jest version runs its suite.
* {#s-s6e3j6 <arch,m-f9xsif@e917ff9} The package includes `AGENTS.md`, `README.md`,
  `observations.md`, `orchestration.md`, `docs/`, `roles/`, `skills/`, `specs/`,
  `bin/` and `scripts/` so installed commands can print setup guidance and
  agents can read the shared process resources.



## Packages and Dependencies

`package.json`:

* {#s-197fll <m-97esna@265db3e,m-xaxdow@2c52697} npm scripts expose `validate`, `remap`, `clean`, `diagnostics`, `query` and `find-conflicts` through `bin/concord`; `reamp` may remain as a deprecated compatibility script, and former checker commands are not exposed as canonical npm scripts.

## Build and Test

* {#s-wkn4ht <arch} `npm test` runs the complete Jest suite, including the browser-based website test.
* {#s-p5xc9h <arch} On a fresh checkout without Playwright Chromium installed, run `npm run install:website-browser` once before `npm test`.




## Error Handling

* {#s-pa182t <arch} The `concord` entry point forwards a dispatched utility's
  stderr lines unchanged.
* {#s-al3hui <arch} If starting a dispatched utility fails, `concord` writes one
  stderr line naming the utility and the start error, then exits 1.

## Concord's own link coverage

* {#s-cvcvj4 <m-bvlr0p@8f35918} `concord validate` refuses an implementation region that lacks an
  overlapping resolving stable `@tested-by #ut-…` reference to a unit test
  unit that proves a statement implemented by that region.
