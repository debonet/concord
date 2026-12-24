# Build

Statement ids: complete

{#s-0scrxa <arch,m-la578k} `concord migrate` dispatches to the project-name migration
  utility specified in `specs/concord-process.md`, preserving its working
  directory, standard streams and exit status.
* {#s-3y9yt4 <arch} The worklist-page template uses the companion JavaScript source
  `scripts/worklist-page-script.js`; Concord embeds that source when it writes
  the self-contained HTML page.
* {#s-4pyvbb <arch,m-f9xsif} The `concord` entry point dispatches utility names and arguments
  to their respective commands, preserving the caller's working directory
  and exit status. Users invoke utilities as `concord <utility> <arguments>`.
* {#s-al3hui <arch} If starting a dispatched utility fails, `concord` writes one
  stderr line naming the utility and the start error, then exits 1.

## Concord's own link coverage

* {#s-cvcvj4 <m-bvlr0p} `concord validate` refuses an implementation region that lacks an
  overlapping resolving stable `@tested-by #ut-…` reference to a unit test
  unit that proves a statement implemented by that region.
{#s-d7r8mf <m-fs0ztp} The `concord` entry point dispatches `review-content` to the content-review queue specified in `specs/content-review.md`.
* {#s-e2k4p9 <m-97esna,m-xaxdow} npm scripts expose `validate`, `remap`, `clean`, `diagnostics`, `query` and `find-conflicts` through `bin/concord`; former checker commands are not exposed as canonical npm scripts.

## Build and Test

* {#s-jrxz5t <m-3xe0af} The `concord diagnostics` command prints the complete project-wide relationship and checker report, or a report for one spec path; it does not accept query or gate options.
* {#s-nur3h4 <arch,m-f9xsif} The published npm package exposes only the `concord`
  executable; utility files in `bin/` are implementation entry points, not
  separately installed npm commands.
  {#s-p5xc9h <arch} On a fresh checkout without Playwright Chromium installed, run `npm run install:website-browser` once before `npm test`.




## Error Handling

* {#s-pa182t <arch} The `concord` entry point forwards a dispatched utility's
  stderr lines unchanged.
* {#s-s6e3j6 <arch,m-f9xsif} The package includes `AGENTS.md`, `README.md`,
  `observations.md`, `orchestration.md`, `docs/`, `roles/`, `skills/`, `specs/`,
  `bin/` and `scripts/` so installed commands can print setup guidance and
  agents can read the shared process resources.



## Packages and Dependencies

`package.json`:

* {#s-v3qk8m <m-97esna,m-xaxdow} The `concord` entry point dispatches `validate`, `remap`, `clean` and `find-conflicts` to the checker, assignment, cache and conflict-detection implementations.
* {#s-wkn4ht <arch} `npm test` runs the complete Jest suite, including the browser-based website test.
* {#s-z9m3q2 <arch} Jest excludes generated fixture files under every project-root or module-root `tmp/` directory from the project's test suites.
* {#s-zrgt7e <arch} A command resolves every npm module it loads from Concord's
  own dependencies, except that `spec-coverage` starts each declared jest
  run with the `jest` its run directory resolves, so the adopting project's
  jest version runs its suite.

## Test command timing

* {#s-ielv20 <arch,m-t1m1ng} The project's declared test commands are the full Jest suite `npm test` and the targeted website suite `npm run test:website`; the deployment workflow declares no test command.
* {#s-n5x9d1 <arch,m-t1m1ng} Both declared Jest test commands run through the project's timing wrapper, which forwards Jest arguments, standard output, standard error, and its exit result without changing test selection or results.
* {#s-qitads <arch,m-t1m1ng} Every declared Jest test command writes one `Test command wall time: <duration>; exit <status>` report to standard error after the runner completes or fails to start; the duration is measured monotonically around the complete runner process.
* {#s-pusubv <arch,m-t1m1ng} Jest's ordinary suite report includes a duration for every completed suite when the runner provides suite timing, for both full and targeted test runs.
* {#s-6bmxne <arch,m-t1m1ng} After a Jest run completes, its timing report includes the sum of completed-suite durations, labels that sum separately from wrapper wall time, and states that suite durations may overlap when Jest runs suites in parallel.
* {#s-w8xj3a <arch,m-t1m1ng} Test timing diagnostics are written to standard error so Jest JSON and other machine-readable standard output remains unchanged.
* {#s-5e00cr <arch,m-t1m1ng} If Jest fails before producing suite results, the wrapper still reports wall time and preserves the runner's failure details and nonzero exit status; no suite-duration sum is reported when no suite results exist.
* {#s-br6k1n <m-k8p3qv} The `concord` entry point dispatches `test --changed` to the incremental test runner; this command does not change the full-run behavior of `npm test`.

* {#s-4h3884 <m-z98f15} The website is excluded from the npm package's explicit file allowlist, and a packaging test verifies that the package tarball contains no website files.
* {#s-m0o9n9 <m-76y082} Concord's npm package includes the canonical skill at `skills/concord/SKILL.md`.
* {#s-hlhd1s <m-n82jl5} The npm package includes skills/concord/SKILL.md but excludes its .concord sidecar.
