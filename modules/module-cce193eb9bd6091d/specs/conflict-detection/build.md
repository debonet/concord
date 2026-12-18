# Conflict review command behavior

Statement ids: complete

## Candidate queue

* {#s-xrmdr0 <arch,m-count1} With no mode option, `concord find-conflicts` reports the eligible candidate count.
* {#s-4we0bz <arch,m-count1} Candidate details in the report are printed only in `--human` mode.
* {#s-0e4cgz <arch,m-count1} `concord find-conflicts --count` prints the eligible candidate count.
* {#s-l6tk8o <arch,m-count1} `concord find-conflicts --nextreview` atomically timestamps and returns one candidate with `remaining_count`.
* {#s-ij58ip <arch,m-count1} `--since <duration>` selects the cooldown for `--count` and `--nextreview`.
* {#s-xno68n <arch,m-count1} `concord find-conflicts --nextopen` returns an open candidate.
* {#s-58tw54 <arch,m-count1} `concord find-conflicts --mark <id> <status>` updates a candidate's review status and timestamp as specified by `specs/spec-conflicts.md`.
