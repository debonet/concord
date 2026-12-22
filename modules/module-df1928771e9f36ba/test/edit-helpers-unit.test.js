"use strict";

const { fvaEditForSpec } = require(
  "../scripts/specification-remapping.js"
);
const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../project-index/scripts/project-source-reader.js" );
const aSource = faSourceReader({
  ConfigReader: class {},
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" )
});
const sDirRoot = path.join( __dirname, "..", "tmp",
  `edit-helpers-ignored-${process.pid}` );

afterEach(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-s0vyhy
// @proves s-y5q2c7
// @proves s-68ab71
// @proves s-8l7d01
// @proves s-r8f6m1
// @proves s-e9v4n3
// @proves s-9b6a12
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
    sRef: "s-root", aTarget: { sType: "s", sHash: "abcdef0" }
  };
  const aRefRetyped = {
    sId: "s-old-root", sIdRetyped: "m-new-root", sLabel: null,
    sStamp: "1111111", sRef: "s-old-root@1111111"
  };
  const aRefStale = {
    sId: "s-root", sIdRetyped: null, sLabel: null, sStamp: "0000000",
    sRef: "s-root@0000000", aTarget: { sType: "s", sHash: "abcdef0" }
  };
  const aList = { nArch: -1, vaRef: [ aRef, aRefRetyped ] };
  const aRoots = { alistForMarker: new Map([
    [ aMarker, aList ],
    [ aMarkerStale, { nArch: -1, vaRef: [ aRefStale ] } ]
  ]) };
  const aModel = { aLines: { vaTarget: [{
    aMarker, sRelationship: "points-to",
    sTarget: "s-old-pointer", sIdRetyped: "s-new-pointer"
  }] } };

  const vaEdit = fvaEditForSpec(
    aModel,
    [ aMarker, aMarkerStale, aMarkerMalformed ],
    aRoots,
    new Map([[ aMarker, "s-new001" ]])
  );

  expect( vaEdit ).toHaveLength( 2 );
  expect( vaEdit[ 0 ]).toMatchObject({
    aMarker,
    sIdNew: "s-new001",
    vsStamp: [],
    vsRetype: [
      "specs/a.md:7  s-old-root -> m-new-root\n",
      "specs/a.md:7  s-old-pointer -> s-new-pointer\n"
    ],
    sToken: "{#s-new001 <s-root,m-new-root "
      + ">s-new-pointer probe}"
  });
  expect( aMarker.sText ).toBe( "kept text" );
  expect( vaEdit[ 1 ].sToken ).toBe( "{#s-old002 <s-root probe}" );
  expect( aMarkerStale.sList ).toBe( "s-root@0000000" );
  expect( aMarkerMalformed.sList ).toBe( "s-missing,s-also-missing" );

  const aMotivePlaceholder = {
    ...fMarker( "m-?root", null ), sType: "m", sHash: "abcdef0"
  };
  const aSpecMarker = fMarker( "s-child01", "m-?root" );
  aSpecMarker.bProbe = false;
  const aMotiveRef = {
    sId: null, sIdRetyped: null, sLabel: "root", sStamp: null,
    sRef: "m-?root", aTarget: aMotivePlaceholder
  };
  const vaLabeledEdit = fvaEditForSpec(
    { aLines: { vaTarget: [] } },
    [ aMotivePlaceholder, aSpecMarker ],
    { alistForMarker: new Map([
      [ aMotivePlaceholder, { nArch: -1, vaRef: [] } ],
      [ aSpecMarker, { nArch: -1, vaRef: [ aMotiveRef ] } ]
    ]) },
    new Map([[ aMotivePlaceholder, "m-new001" ]])
  );
  expect( vaLabeledEdit ).toHaveLength( 2 );
  expect( vaLabeledEdit[ 0 ].sIdNew ).toBe( "m-new001" );
  expect( vaLabeledEdit[ 1 ].sToken )
    .toBe( "{#s-child01 <m-new001}" );
});

// @proves s-bpzckm
/* {#ut-7f6l71} */ test( "reader ignores configured directory names at any path depth", () => {
  [
    "packages/demo/node_modules/example/index.js",
    "packages/demo/node_modules-old/file.js",
    "packages/demo/src/file.js"
  ].forEach(( sPath ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, "source" );
  });
  const reader = new aSource.TreeReader( sDirRoot, {
    vsDirIgnored: [ "node_modules" ]
  });
  expect( reader.fvsPathUnder( "packages", ( sPath ) => (
    fs.statSync( path.join( sDirRoot, sPath )).isFile()
  ))).toEqual([
    "packages/demo/node_modules-old/file.js",
    "packages/demo/src/file.js"
  ]);
});
