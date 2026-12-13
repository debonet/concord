"use strict";

const { fsSuiteForPath } = require( "./spec-map-report-api.js" );
const { faSplitParts } = require( "../scripts/spec-map-split-parts.js" );

// @proves s-3oxidy
/* {#ut-td7ejk} */ test( "maps test file paths to their configured suite or no suite", () => {
  const vaSuite = [
    { sName: "root", vsDir: [ "test" ] },
    { sName: "web-client", vsDir: [ "packages/web-client/test" ] },
    { sName: "remote-pacts", vsDir: [ "packages/remote-pacts/test" ] }
  ];
  expect( fsSuiteForPath( vaSuite, "test/spec-map.test.js" )).toBe( "root" );
  expect( fsSuiteForPath(
    vaSuite, "packages/web-client/test/client.test.js"
  )).toBe( "web-client" );
  expect( fsSuiteForPath(
    vaSuite, "packages/remote-pacts/test/remote.test.js"
  )).toBe( "remote-pacts" );
  expect( fsSuiteForPath( vaSuite, "docs/readme.test.js" )).toBe( "" );
});

// @proves s-rn2itq
/* {#ut-q6wil8} */ test( "detects a test call shared by both implementation regions", () => {
  const fbCallsShareRegion = faSplitParts({}).fbCallsShareRegion;
  const aImplementation = { nRegionStart: 10, nRegionEnd: 20 };
  const aProof = { nRegionStart: 15, nRegionEnd: 25 };
  expect( fbCallsShareRegion([
    { sKind: "test", nStart: 9, nEnd: 16 }
  ], aImplementation, aProof )).toBe( true );
  expect( fbCallsShareRegion([
    { sKind: "test", nStart: 1, nEnd: 10 }
  ], aImplementation, aProof )).toBe( false );
  expect( fbCallsShareRegion([
    { sKind: "test", nStart: 20, nEnd: 26 }
  ], aImplementation, aProof )).toBe( false );
  expect( fbCallsShareRegion([
    { sKind: "other", nStart: 15, nEnd: 16 }
  ], aImplementation, aProof )).toBe( false );
});
