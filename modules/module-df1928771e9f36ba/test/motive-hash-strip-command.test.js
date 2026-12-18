"use strict";

const { fzMain } = require( "../scripts/concord-migrate.js" );

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-mig028
// @proves s-mig029
// @proves s-mig030
// @proves s-mig031
/* {#ut-mvcli1} */ test( "migrate exposes hash stripping as a one-time migration operation", () => {
  let sOutput = "";
  let maProtectedTextSpan = null;
  const nExit = fzMain([ "--strip-motive-hashes" ], ".",
    ( sText ) => { sOutput += sText; }, () => {}, {
      faContextModel: () => ({
        sProblem: null,
        aModel: { vaMarker: [{
          sType: "m", sPath: "intent/blue.md", nOffset: 0,
          sToken: "{#m-abc123}", sTextRaw: "make it blue"
        }] }
      }),
      faSpecificationIntegrity: () => ({
        sProblem: null, vaViolation: [], vaProblem: [], aLedger: {}, aNext: {}
      }),
      faStripMotiveHashes: ( _sRoot, aOptions ) => {
        maProtectedTextSpan = aOptions.maProtectedTextSpan;
        return { cReferences: 0, cFiles: 0, vaChanged: [] };
      }
    }
  );
  expect( nExit ).toBe( 0 );
  expect( sOutput ).toBe( "stripped motive hashes from 0 references in 0 files\n" );
  expect( maProtectedTextSpan.get( "intent/blue.md" )).toEqual([
    { nStart: "{#m-abc123}".length,
      nEnd: "{#m-abc123}".length + "make it blue".length }
  ]);
});

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-mig022
/* {#ut-mvh002} */ test( "hash migration verifies then updates statement baselines", () => {
  const aOld = { sType: "s", sId: "s-old001", sPath: "specs/a.md" };
  const aOther = { sType: "s", sId: "s-other1", sPath: "specs/a.md" };
  const aLedger = { version: 2, statements: {
    "s-old001": { hash: "old-hash", status: "active" },
    "s-other1": { hash: "same-hash", status: "active" }
  }};
  const aCall = [];
  let aWritten = null;
  const aContext = ( _sRoot ) => ({
    sProblem: null,
    aModel: { vaMarker: [ aOld, aOther ], aRootRefs: {} }
  });
  const faIntegrity = ( _sRoot, _aModel ) => {
    aCall.push( "integrity" );
    if( aCall.filter(( s ) => s === "integrity" ).length === 1 ){
      return {
        sProblem: null, vaViolation: [], aLedger, aNext: aLedger
      };
    }
    if( aCall.filter(( s ) => s === "integrity" ).length === 2 ){
      return { fsHash: ( aMarker ) => aMarker.sId === "s-old001"
        ? "new-hash" : "same-hash" };
    }
    return { sProblem: null, vaViolation: [] };
  };
  const nExit = fzMain([ "--strip-motive-hashes" ], ".", () => {}, () => {}, {
    faContextModel: aContext,
    faSpecificationIntegrity: faIntegrity,
    fzWriteSpecificationIntegrity: ( _sRoot, aSaved ) => {
      aWritten = aSaved.aNext;
    },
    faStripMotiveHashes: () => {
      aCall.push( "strip" );
      return { cFiles: 1, cReferences: 1, vaChanged: [] };
    }
  });

  expect( nExit ).toBe( 0 );
  expect( aCall ).toEqual([
    "integrity", "strip", "integrity", "integrity"
  ]);
  expect( aWritten.statements[ "s-old001" ].hash ).toBe( "new-hash" );
  expect( aWritten.statements[ "s-other1" ].hash ).toBe( "same-hash" );

  const fStrip = jest.fn();
  expect( fzMain([ "--strip-motive-hashes" ], ".", () => {}, () => {}, {
    faContextModel: aContext,
    faSpecificationIntegrity: () => ({
      sProblem: null, vaViolation: [{ sProblem: "existing statement changed" }]
    }),
    faStripMotiveHashes: fStrip
  })).toBe( 1 );
  expect( fStrip ).not.toHaveBeenCalled();
});
