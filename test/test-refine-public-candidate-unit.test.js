"use strict";

const { faPublicCandidate, vaChecklist } = require( "../scripts/test-refine.js" );

// @proves s-m8rxw7
// @proves s-tn5eaa
// @proves s-3hllks
// @proves s-3flano
// @proves s-q45siv
// @proves s-jzskz4
/* {#ut-71j23b} */ test( "renders candidate details and the complete evidence-review instructions", () => {
  const aCandidate = {
    code_file: "src/a.js",
    scope: "source-region",
    first_line: 8,
    last_line: 14,
    implemented_statements: [{ id: "s-rf0001", text: "A rule." }],
    uncovered_statements: [{ id: "s-rf0001", text: "A rule." }],
    source: "function handle(){ return true; }"
  };

  const aPublic = faPublicCandidate(
    aCandidate, vaChecklist, 2, 1, { sValue: "1/3" }, "bin/concord"
  );

  expect( aPublic ).toMatchObject({
    available: true,
    candidate: aCandidate,
    remaining_count: 2,
    file_remaining_count: 1,
    file_complete: false,
    checklist: vaChecklist
  });
  expect( aPublic.instructions ).toContain(
    "A matching @proves link alone does not establish behavioral coverage"
  );
  expect( aPublic.instructions ).toContain(
    "Before adding test links, confirm that the region is cohesive"
  );
  expect( aPublic.instructions ).toContain(
    "Multiple units may cover different branches of one cohesive behavior; "
      + "link each relevant unit"
  );
  expect( aPublic.instructions ).toContain(
    "that its specified behavior is verified by the supplied test units "
      + "collectively"
  );
  expect( aPublic.instructions ).toContain(
    "split the @implements groups into cohesive regions"
  );
  expect( aPublic.instructions ).toContain(
    "Never close a broad region with tests that cover only separate pieces"
  );
  expect( aPublic.instructions ).toContain(
    "#ut- only when a test verifies exactly one implementation region"
  );
  expect( aPublic.instructions ).toContain(
    "use #it- when it intentionally spans regions or modules"
  );
  expect( aPublic.instructions ).toContain(
    "Integration tests and unclassified legacy test units may be inspected "
      + "as evidence, but neither can close a missing-unit-test candidate"
  );

  const aLast = faPublicCandidate(
    aCandidate, vaChecklist, 0, 0, { sValue: "1/3" }, "bin/concord"
  );
  expect( aLast ).toMatchObject({
    remaining_count: 0,
    file_remaining_count: 0,
    file_complete: true,
    next_command: "bin/concord diagnostics && bin/concord migrate "
      + "test-refine --next --shard 1/3"
  });
});
