# Build, Layout, and Run

Statement ids: complete



Define Concord's toolchain, layout, dependencies and the named commands
every fixer invokes; no fixer runs `node`, `jest` or an ad-hoc pipeline
outside these.




```
Concord package root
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
                             (specs/observations/observations.md)
  spec-coverage-review.md    classified uncovered code of Concord's own
                             (specs/spec-coverage.md)
  bin/                       the concord entry point and utility commands:
                             validate, remap, clean, diagnostics, spec-coverage,
                             find-conflicts,
                             review-content,
                             agents-sync, concord-hook, context, tree,
                             link-propose, link-refine,
                             concord-init, concord-migrate, concord-move,
                             concord-remove
  scripts/                   the modules behind the commands, and the
                             worklist page template
  specs/                     Concord's specs
  test/                      Concord's jest tests
  tmp/                       scratch and fixture trees (gitignored)
```


## The commands

* {#p-38dc0a >s-xrmdr0} With no mode option, `concord find-conflicts` reports the eligible candidate count.
* {#p-1cc8a5 >s-4we0bz} Candidate details in the report are printed only in `--human` mode.
* {#p-533b66 >s-0e4cgz} `concord find-conflicts --count` prints the eligible candidate count.
* {#p-c8271d >s-l6tk8o} `concord find-conflicts --nextreview` atomically timestamps and returns one candidate with `remaining_count`.
* {#p-830e31 >s-ij58ip} `--since <duration>` selects the cooldown for `--count` and `--nextreview`.
* {#p-5091cd >s-xno68n} `concord find-conflicts --nextopen` returns an open candidate.
* {#p-337e2e >s-58tw54} `concord find-conflicts --mark <id> <status>` updates a candidate's review status and timestamp as specified by `specs/conflict-detection/spec-conflicts.md`.
* 
