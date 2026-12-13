"use strict";

// @proves s-ba6b5c
// @proves s-jr9fxe
// @proves s-2ggdsa
const { faEntryResolved } = require( "../scripts/spec-coverage-map.js" );
const { fsHashForRegion } = require( "../scripts/spec-coverage-measure.js" );

/* {#ut-d6me9u} */ test( "faEntryResolved maps moved entries and classifies stale or discharged regions", () => {
  const sPath = "src/resolved.js";
  const vsLine = [ "const fzTarget = () => 1;" ];
  const aFile = { sText: vsLine.join( "\n" )};
  const aRegion = {
    sPath, nFirst: 1, nLast: 1, vnUnit: [], vsIdStmt: []
  };
  const aMap = {
    aMeasurement: { aFile: { [ sPath ]: aFile }},
    vaRegion: [ aRegion ]
  };
  const aEntry = ({
    sPath: sEntryPath = sPath,
    nFirst = 10,
    nLast = 10,
    sHash = fsHashForRegion( vsLine, 1, 1 ),
    sVerdict = "missing-test"
  } = {}) => ({ sPath: sEntryPath, nFirst, nLast, sHash, sVerdict });

  const aMoved = faEntryResolved( aEntry(), aMap );
  expect( aMoved ).toMatchObject({ sState: "live", vaRegion: [ aRegion ]});

  expect( faEntryResolved( aEntry({ sPath: "src/missing.js" }), aMap ))
    .toMatchObject({ sState: "stale", vaRegion: []});
  expect( faEntryResolved( aEntry({ sHash: "0000000" }), aMap ))
    .toMatchObject({ sState: "stale", vaRegion: []});
  expect( faEntryResolved( aEntry(), {
    ...aMap, vaRegion: []
  })).toMatchObject({ sState: "stale", vaRegion: []});

  expect( faEntryResolved( aEntry(), {
    ...aMap,
    vaRegion: [{ ...aRegion, vnUnit: [ 0 ]}]
  })).toMatchObject({ sState: "discharged"});
  expect( faEntryResolved( aEntry({ sVerdict: "unspecified" }), {
    ...aMap,
    vaRegion: [{ ...aRegion, vsIdStmt: [ "s-aaaaaa" ]}]
  })).toMatchObject({ sState: "discharged"});
});
