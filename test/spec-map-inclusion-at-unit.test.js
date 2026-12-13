"use strict";

const { faInclusionAt } = require( "../scripts/spec-map-index.js" );

const aCtx = {
  sPath: "specs/example.md",
  vnLineStart: [ 0, 10, 30, 50 ]
};

const faBlock = ( sText ) => ({
  sText,
  vaSeg: [{ nLine: 2, nCol: 4, nStart: 0 }]
});

// @proves s-ixasv4
/* {#ut-bwfdan} */ test( "an inclusion records its parsed target and original source position", () => {
  const aBlock = faBlock( "Before {s-abc123} after" );
  const aInclusion = faInclusionAt( aCtx, aBlock, 7, 3 );

  expect( aInclusion ).toEqual({
    sWritten: "{s-abc123}",
    aRef: {
      sRef: "s-abc123", sId: "s-abc123", sStamp: null,
      sLabel: null, sType: "s"
    },
    sPath: "specs/example.md",
    nLine: 3,
    nOffset: 41,
    nRel: 4
  });
  expect( faInclusionAt( aCtx, aBlock, 7, 3 )).toEqual( aInclusion );

  expect( faInclusionAt(
    aCtx, faBlock( "{m-?heading}" ), 0, 0
  ).aRef ).toEqual({
    sRef: "m-?heading", sId: null, sStamp: null,
    sLabel: "heading", sType: "m"
  });
  expect( faInclusionAt(
    aCtx, faBlock( "{s-abc123" ), 0, 0
  )).toMatchObject({ sWritten: "{s-abc123", aRef: null });
  expect( faInclusionAt(
    aCtx, faBlock( "{s-bad}" ), 0, 0
  )).toMatchObject({ sWritten: "{s-bad}", aRef: null });
});
