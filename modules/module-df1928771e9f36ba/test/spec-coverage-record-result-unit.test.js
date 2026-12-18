"use strict";

const path = require( "path" );
const { faRecordForResult } = require(
  "../scripts/spec-coverage-collect.js"
);

const sDirRoot = path.join( __dirname, "../../.." );
const sPathSource = path.join( sDirRoot,
  "modules/module-df1928771e9f36ba/scripts/coverage-sample.js" );

// @proves s-exgipl
// @proves s-ficxlp
// @proves s-446dq0
// @proves s-tinzvo
/* {#ut-b4n8kb} */ test( "record attribution separates test hits and file-level hits", () => {
  const aRecord = faRecordForResult({
    sDirRoot,
    sSuite: "root",
    sPathTest: path.join( sDirRoot, "test", "coverage-sample.test.js" ),
    aCoverage: {
      [ sPathSource ]: {
        statementMap: {
          0: { start: { line: 3, column: 0 }},
          1: { start: { line: 4, column: 0 }},
          2: { start: { line: 5, column: 0 }},
          3: { start: { line: 6, column: 0 }}
        },
        s: { 0: 1, 1: 2, 2: 1, 3: 2 }
      }
    },
    aWindow: {
      vaTest: [
        {
          sName: "first test run",
          nKey: null,
          nSourceLine: 10,
          nSourceColumn: 1,
          bAttributionIncomplete: false,
          vnLineFrame: [],
          avzRaised: { [ sPathSource ]: [ 0, 1, 1, 1, 3, 1 ] }
        },
        {
          sName: "second run",
          nKey: null,
          nSourceLine: 20,
          nSourceColumn: 1,
          bAttributionIncomplete: false,
          vnLineFrame: [],
          avzRaised: { [ sPathSource ]: [ 1, 1, 2, 1 ] }
        }
      ]
    }
  });

  expect( aRecord.aFile[ "modules/module-df1928771e9f36ba/scripts/coverage-sample.js" ]).toEqual({
    vnLine: [ 3, 4, 5, 6 ],
    avnUnitForLine: {
      3: [ 0 ],
      4: [ -1 ],
      5: [ 1 ],
      6: [ -1 ]
    }
  });
  expect( aRecord.bWindow ).toBe( true );
  expect( aRecord.vaTest.map(( aTest ) => aTest.sName )).toEqual([
    "first test run", "second run"
  ]);

  const aFileRecord = faRecordForResult({
    sDirRoot,
    sSuite: "root",
    sPathTest: path.join( sDirRoot, "test", "coverage-sample.test.js" ),
    aCoverage: {
      [ sPathSource ]: {
        statementMap: { 0: { start: { line: 3, column: 0 }}},
        s: { 0: 1 }
      }
    },
    aWindow: null
  });
  expect( aFileRecord.bWindow ).toBe( false );
  expect( aFileRecord.aFile[ "modules/module-df1928771e9f36ba/scripts/coverage-sample.js" ]).toEqual({
    vnLine: [ 3 ],
    avnUnitForLine: { 3: [ -1 ] }
  });
});
