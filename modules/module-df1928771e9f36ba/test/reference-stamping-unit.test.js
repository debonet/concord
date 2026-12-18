"use strict";

const {
  fsRefStamped
} = require( "../scripts/specification-remapping.js" );
const { fvsLineAssignTestSpecificationLinks } = require(
  "../scripts/specification-link-remapping.js"
);

// @proves s-60d2be
// @proves s-68ab71
// @proves s-7feec8
// @proves s-0y4x9b
// @proves s-9b6a12
// @proves s-bdf164
// @proves s-3b2fc6
// @proves s-1d32a9
// @proves s-4f3e10
// @proves s-33c561
// @proves s-20552a
// @proves s-mig032
// @proves s-mig027
/* {#ut-vv365h} */ test( "writes specification and motive roots without hashes", () => {
  const aTarget = { sType: "s", sHash: "a1b2c3d" };
  const aLabels = new Map([[ aTarget, "s-new001" ]]);

  expect( fsRefStamped({
    sIdRetyped: null, sLabel: "root", aTarget, sStamp: null
  }, aLabels )).toBe( "s-new001" );

  expect( fsRefStamped({
    sIdRetyped: null, sLabel: null, sId: "s-old001", aTarget, sStamp: null
  }, aLabels )).toBe( null );

  expect( fsRefStamped({
    sIdRetyped: null, sLabel: null, sId: "s-old001", aTarget,
    sStamp: "0000000"
  }, aLabels )).toBe( "s-old001" );

  expect( fsRefStamped({
    sIdRetyped: "s-current", sLabel: null, sId: "s-old001", aTarget,
    sStamp: null
  }, aLabels )).toBe( null );

  const aMotive = { sType: "m", sHash: "d7c6b5a" };
  expect( fsRefStamped({
    sIdRetyped: null, sLabel: "motive", aTarget: aMotive, sStamp: null
  }, new Map([[ aMotive, "m-new001" ]]))).toBe( "m-new001" );
  expect( fsRefStamped({
    sIdRetyped: null, sLabel: null, sId: "m-old001",
    sRef: "m-old001", aTarget: aMotive,
    sStamp: "d7c6b5a"
  }, new Map())).toBeNull();
});

// @proves s-20552a
// @proves s-68ab71
// @proves s-7ty0x7
// @proves s-9b6a12
/* {#ut-x0kbb2} */ test( "remap strips only legacy specification hashes from test directives", () => {
  const sBefore = [
    "// @proves s-abc123@1234567",
    "// @guards s-def456@7654321",
    "// @proves m-ghi789",
    "test( \"x\", () => {} );",
    ""
  ].join( "\n" );
  const aTest = {
    sPath: "test/example.test.js", sText: sBefore,
    vaLink: [
      { nLine: 1, sId: "s-abc123", sHash: "1234567", bGuard: false },
      { nLine: 3, sId: "m-ghi789", sHash: "abcdef0", bGuard: false }
    ],
    vaGuard: [{ nLine: 2, sId: "s-def456", sHash: "7654321", bGuard: true }],
    vaImplements: []
  };
  const aWrites = [];
  const reader = { sDirRoot: process.cwd(), fWriteText: ( ...va ) => aWrites.push( va ) };
  const vsLine = fvsLineAssignTestSpecificationLinks(
    reader, { vaTestParsed: [ aTest ] }
  );
  expect( aWrites ).toEqual([[ "test/example.test.js", [
    "// @proves s-abc123",
    "// @guards s-def456",
    "// @proves m-ghi789",
    "test( \"x\", () => {} );",
    ""
  ].join( "\n" ) ]]);
  expect( vsLine ).toEqual([
    "test/example.test.js:1  s-abc123@1234567 -> s-abc123\n",
    "test/example.test.js:2  s-def456@7654321 -> s-def456\n"
  ]);
});
