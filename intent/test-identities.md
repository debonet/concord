# Stable unit and integration test identities

* {#m-c7c59d} USER: "Change Concord’s test identity scheme to use #ut-… for unit tests and #it-… for integration tests. These are explicit, stable identities; their two-letter prefixes do not mean the tags are synthetic.

A unit test must verify exactly one implementation region in exactly one module. An integration test may span implementation regions and modules, but does not satisfy unit-test coverage. An @proves group applies its statements to every test unit whose source overlaps the group, so one group may prove multiple #ut- or #it- tests. Do not create or use #pf- identities.

First update the specs, including migration behavior for existing #t- markers and kind=unit|integration attributes. Preserve existing test identities where possible, and do not guess a legacy test’s kind when the evidence is insufficient. Then update the parser, reamp, validation, coverage, tree, get/find, modularization reports, tests, and documentation. Run the full test suite and Concord validation."
