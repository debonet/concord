"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faMotiveIntegrity } = require( "../scripts/motive-integrity.js" );
const { fzWriteMotiveIntegrity } = require( "../scripts/motive-integrity-writer.js" );

const fTemp = () => fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/concord-motive-integrity-" )
);
const fModel = ( sTextRaw = "USER: \"keep this verbatim\"" ) => ({
  vaMarker: [{
    sType: "m", sId: "m-abc123", sTextRaw, bMalformed: false,
    sPath: "intent/change.md", nLine: 1, sSupersededBy: null
  }],
  aRootRefs: { vaList: [] }
});

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-motv02
// @proves s-motv03
// @proves s-motv04
// @proves s-mig033
// @proves s-mig034
// @proves s-motv06
// @proves s-motv07
// @proves s-moti03
// @proves s-moti04
// @proves s-moti06
// @proves s-moti07
// @proves s-moti01
// @proves s-motv12
/* {#ut-mvi001} */ test( "motive integrity bootstraps, preserves snapshots, and rejects text edits", () => {
  const sRoot = fTemp();
  const aEmpty = faMotiveIntegrity( sRoot, {
    vaMarker: [], aRootRefs: { vaList: [] }
  });
  expect( aEmpty.vaProblem ).toEqual([]);
  const aInitial = faMotiveIntegrity( sRoot, fModel());
  expect( aInitial.vaProblem ).toContainEqual(expect.objectContaining({
    sProblem: expect.stringContaining( "motive-hashes.json is missing" )
  }));
  expect( aInitial.bChanged ).toBe( true );
  expect( aInitial.vaViolation ).toEqual([]);
  fzWriteMotiveIntegrity( sRoot, aInitial );
  const aSaved = JSON.parse( fs.readFileSync(
    path.join( sRoot, ".concord/motive-hashes.json" ), "utf8"
  ));
  expect( aSaved.version ).toBe( 1 );
  expect( aSaved.motives[ "m-abc123" ] ).toMatchObject({
    status: "active", hash: expect.stringMatching( /^[0-9a-f]{64}$/ )
  });

  const aChanged = faMotiveIntegrity( sRoot, fModel( "USER: changed" ));
  expect( aChanged.vaViolation ).toHaveLength( 1 );
  expect( aChanged.vaViolation[ 0 ].sProblem ).toMatch( /immutable motive #m-abc123/ );
  expect( JSON.parse( fs.readFileSync(
    path.join( sRoot, ".concord/motive-hashes.json" ), "utf8"
  )).motives[ "m-abc123" ].hash ).toBe( aSaved.motives[ "m-abc123" ].hash );

  fs.writeFileSync( path.join( sRoot, ".concord/motive-hashes.json" ), "{ broken" );
  const aUnreadable = faMotiveIntegrity( sRoot, fModel());
  expect( aUnreadable.sProblem ).not.toBeNull();
  expect( aUnreadable.aLedger ).toBeNull();
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-v8c3m1
/* {#ut-mvi003} */ test( "a changed intent is recorded under a new motive id", () => {
  const sRoot = fTemp();
  const aOld = {
    sType: "m", sId: "m-old001", sTextRaw: "USER: Make it blue",
    bMalformed: false, sPath: "intent/blue.md", nLine: 1,
    sSupersededBy: null
  };
  const aInitial = faMotiveIntegrity( sRoot, {
    vaMarker: [ aOld ], aRootRefs: { vaList: [] }
  });
  fzWriteMotiveIntegrity( sRoot, aInitial );
  const aNew = {
    sType: "m", sId: "m-new001", sTextRaw: "USER: Make it red",
    bMalformed: false, sPath: "intent/red.md", nLine: 1,
    sSupersededBy: null
  };
  const aNext = faMotiveIntegrity( sRoot, {
    vaMarker: [ aOld, aNew ], aRootRefs: { vaList: [] }
  });

  expect( aNext.vaViolation ).toEqual([]);
  expect( aNext.aNext.motives[ "m-old001" ].hash )
    .toBe( aInitial.aNext.motives[ "m-old001" ].hash );
  expect( aNext.aNext.motives[ "m-new001" ].status ).toBe( "active" );
});

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-motv13
/* {#ut-mvw001} */ test( "motive integrity writer persists sorted, canonical records", () => {
  const sRoot = fTemp();
  fzWriteMotiveIntegrity( sRoot, { aNext: { motives: {
    "m-zzz999": { hash: "b".repeat( 64 ), status: "active" },
    "m-aaa111": { hash: "a".repeat( 64 ), status: "active" }
  }}});
  const sText = fs.readFileSync(
    path.join( sRoot, ".concord/motive-hashes.json" ), "utf8"
  );
  expect( sText.indexOf( "m-aaa111" )).toBeLessThan( sText.indexOf( "m-zzz999" ));
  expect( JSON.parse( sText ).version ).toBe( 1 );

  const sPath = path.join( sRoot, ".concord/motive-hashes.json" );
  const fRename = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "rename denied" );
  });
  try{
    expect(() => fzWriteMotiveIntegrity( sRoot, { aNext: { motives: {
      "m-ccc333": { hash: "c".repeat( 64 ), status: "active" }
    }}})).toThrow( "rename denied" );
  }
  finally{
    fRename.mockRestore();
  }
  expect( fs.readFileSync( sPath, "utf8" )).toBe( sText );
  expect( fs.readdirSync( path.dirname( sPath )).filter(( sName ) => (
    sName.startsWith( "motive-hashes.json." ) && sName.endsWith( ".tmp" )
  ))).toEqual([]);
});
