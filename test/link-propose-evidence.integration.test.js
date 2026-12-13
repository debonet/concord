"use strict";

const { EvidenceReader } = require( "../scripts/link-propose-evidence.js" );

// @proves s-epo23m
/* {#it-f9a362} */ test( "mentions evidence resolves exact paths and unique path tails", () => {
  const graph = {
    faFacts: jest.fn(() => ({ vsLiteral: [
      "src/page.css", "./unique.css", "./shared.css", "missing.css"
    ] }))
  };
  const reader = new EvidenceReader({
    aModel: {},
    graph,
    aExecution: { aasPathForCall: new Map() },
    vsPathImpl: [
      "src/page.css", "src/components/unique.css",
      "src/a/shared.css", "src/b/shared.css"
    ]
  });

  expect( reader.fasForTest( "mentions", "test/page.test.js" )).toEqual(
    new Set([ "src/page.css", "src/components/unique.css" ])
  );
  expect( graph.faFacts ).toHaveBeenCalledWith( "test/page.test.js" );
});
