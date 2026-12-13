"use strict";

const {
  fvaEditForSpec, fbPathIgnored
} = require( "../scripts/spec-map-index.js" );

// @proves s-i63o6a
// @proves s-psysjj
// @proves s-s0vyhy
// @proves s-wqdxix
/* {#ut-v7wgmr} */ test( "stamps and retypes roots while leaving existing and malformed lists intact", () => {
  const fMarker = ( sIdPart, sList, sTargets = null ) => ({
    sIdPart, sPath: "specs/a.md", nLine: 7, sList, sTargets,
    sParts: null, sSurface: null, bViaEarly: false, sVia: null,
    sFor: null, bProbe: true, bNotImplemented: false, sText: "kept text"
  });
  const aMarker = fMarker( "s-old001", "s-root,s-old-root@1111111", "s-old-pointer" );
  const aMarkerStale = fMarker( "s-old002", "s-root@0000000" );
  const aMarkerMalformed = fMarker( "s-old003", "s-missing,s-also-missing" );
  const aRef = {
    sId: "s-root", sIdRetyped: null, sLabel: null, sStamp: null,
    sRef: "s-root", aTarget: { sHash: "abcdef0" }
  };
  const aRefRetyped = {
    sId: "s-old-root", sIdRetyped: "s-new-root", sLabel: null,
    sStamp: "1111111", sRef: "s-old-root@1111111"
  };
  const aRefStale = {
    sId: "s-root", sIdRetyped: null, sLabel: null, sStamp: "0000000",
    sRef: "s-root@0000000", aTarget: { sHash: "abcdef0" }
  };
  const aList = { nArch: -1, vaRef: [ aRef, aRefRetyped ] };
  const aRoots = { alistForMarker: new Map([
    [ aMarker, aList ],
    [ aMarkerStale, { nArch: -1, vaRef: [ aRefStale ] } ]
  ]) };
  const aModel = { aLines: { vaTarget: [{
    aMarker, sTarget: "s-old-pointer", sIdRetyped: "s-new-pointer"
  }] } };

  const vaEdit = fvaEditForSpec(
    aModel,
    [ aMarker, aMarkerStale, aMarkerMalformed ],
    aRoots,
    new Map([[ aMarker, "s-new001" ]])
  );

  expect( vaEdit ).toHaveLength( 1 );
  expect( vaEdit[ 0 ]).toMatchObject({
    aMarker,
    sIdNew: "s-new001",
    vsStamp: [ "specs/a.md:7  s-new001  <s-root@abcdef0\n" ],
    vsRetype: [
      "specs/a.md:7  s-old-root -> s-new-root\n",
      "specs/a.md:7  s-old-pointer -> s-new-pointer\n"
    ],
    sToken: "{#s-new001 <s-root@abcdef0,s-new-root "
      + ">s-new-pointer probe}"
  });
  expect( aMarker.sText ).toBe( "kept text" );
  expect( aMarkerStale.sList ).toBe( "s-root@0000000" );
  expect( aMarkerMalformed.sList ).toBe( "s-missing,s-also-missing" );
});

// @proves s-bpzckm
/* {#ut-7f6l71} */ test( "ignores configured directory names at any path depth", () => {
  expect( fbPathIgnored(
    "packages/demo/node_modules/example/index.js", [ "node_modules" ]
  )).toBe( true );
  expect( fbPathIgnored( "src/node_modules-old/file.js", [ "node_modules" ] ))
    .toBe( false );
  expect( fbPathIgnored( "src/file.js", [] )).toBe( false );
});
