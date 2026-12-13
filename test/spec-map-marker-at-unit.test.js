"use strict";

const { faMarkerAt, fsHashForText } = require( "../scripts/spec-map-index.js" );

const faAt = ( sText, sKind = "paragraph" ) => {
  const nMarker = sText.indexOf( "{#" );
  const aCtx = { sPath: "specs/example.md", vnLineStart: [ 0 ] };
  const aBlock = {
    sText,
    sKind,
    nBlock: 3,
    vaSeg: [{ nStart: 0, nLine: 0, nCol: 0 }]
  };
  return faMarkerAt( aCtx, aBlock, [ nMarker ], 0 );
};

// @proves s-7llevg
// @proves s-m176ue
// @proves s-yyli5x
// @proves s-k4mfcb
// @proves s-ar1i87
// @proves s-6dpng1
// @proves s-m3nvmc
// @proves s-s0vyhy
// @proves s-ni7ark
// @proves s-xo5d9n
// @proves s-ixasv4
// @proves s-r1opde
// @proves s-8ej89k
// @proves s-vwf1wr
// @proves s-y1fknl
/* {#ut-cjykli} */ test( "maps marker metadata, validation and inclusion fields without hashing metadata", () => {
  const aPlain = faAt( "{#s-aaaaaa} alpha beta" );
  const aRooted = faAt( "{#s-aaaaaa <m-bbbbbb@1234567} alpha beta" );
  const aProbe = faAt( "{#s-aaaaaa probe} alpha beta" );
  const aUnimplemented = faAt(
    "{#s-aaaaaa not-yet-implemented} alpha beta"
  );
  expect( aRooted.sHash ).toBe( aPlain.sHash );
  expect( aProbe.sHash ).toBe( aPlain.sHash );
  expect( aUnimplemented.sHash ).toBe( aPlain.sHash );
  expect( aProbe.bProbe ).toBe( true );
  expect( aUnimplemented.bNotImplemented ).toBe( true );

  const aPointer = faAt(
    "{#p-aaaaaa >specs/build.md#build-and-test,s-bbbbbb} alpha beta"
  );
  expect( aPointer.sTargets )
    .toBe( "specs/build.md#build-and-test,s-bbbbbb" );
  expect( aPointer.sHash ).toBe( aPlain.sHash );

  const aSurface = faAt( "{#s-aaaaaa surface=browser} body {s-bbbbbb}" );
  const aSameBody = faAt( "{#s-aaaaaa} body {s-bbbbbb}" );
  expect( aSurface.sSurface ).toBe( "browser" );
  expect( aSurface.sHash ).toBe( aSameBody.sHash );
  expect( aSurface.vaInclusion[ 0 ].aRef.sId ).toBe( "s-bbbbbb" );

  const aGuidance = faAt( "{#g-aaaaaa <arch for=fixer via=prompt} route" );
  const aGuidanceWithoutVia = faAt(
    "{#g-aaaaaa <arch for=fixer} route"
  );
  const aGuidanceWithoutAudience = faAt( "{#g-aaaaaa via=prompt} route" );
  expect( aGuidance.bViaPrompt ).toBe( true );
  expect( aGuidance.sHash ).toBe( aGuidanceWithoutVia.sHash );
  expect( aGuidance.sHash ).toBe( aGuidanceWithoutAudience.sHash );

  const aPlaceholder = faAt( "{#s-?goal} unfinished statement" );
  expect( aPlaceholder ).toMatchObject({
    sId: null,
    sLabel: "goal",
    bPlaceholder: true
  });
  expect( faAt( "{#s-?goal not-yet-implemented} text" ).vsReasonAttr )
    .toContain( "not-yet-implemented flag on a placeholder" );
  expect( faAt( "{#m-aaaaaa not-yet-implemented} text" ).vsReasonAttr )
    .toContain( "not-yet-implemented flag on a line of type motive (m)" );
  expect( faAt( "{#s-aaaaaa surface=} text" ).vsReasonAttr )
    .toContain( "surface flag with an empty label" );
  expect( faAt( "{#x-aaaaaa} text" ).sReasonMalformed )
    .toBe( "malformed: no line type x" );
  expect( faAt( "{#s-aaaaaa} text", "heading" ).sReasonMalformed )
    .toBe( "malformed" );

  const aInclusionOutsideCode = faAt(
    "{#s-aaaaaa} {s-bbbbbb} and `{m-cccccc}`"
  );
  expect( aInclusionOutsideCode.vaInclusion ).toHaveLength( 1 );
  expect( aInclusionOutsideCode.vaInclusion[ 0 ].sWritten )
    .toBe( "{s-bbbbbb}" );
  expect( aInclusionOutsideCode.sHash )
    .toBe( fsHashForText( "{s-bbbbbb} and `{m-cccccc}`" ));
});

// @proves s-eab7vh
// @proves s-gry2es
// @proves s-ilmml1
/* {#ut-dsuabo} */ test( "applies marker rules across types, validates ids, and stops at the next marker", () => {
  const vaTyped = [
    [ "{#d-dddddd} definition", "d", "d-dddddd" ],
    [ "{#m-mmmmmm} motive", "m", "m-mmmmmm" ],
    [ "{#i-iiiiii} check", "i", "i-iiiiii" ]
  ].map(([ sText, sType, sId ]) => {
    const aMarker = faAt( sText );
    expect( aMarker ).toMatchObject({ sType, sId, bMalformed: false });
    return aMarker;
  });
  expect( vaTyped.map(( aMarker ) => aMarker.sText )).toEqual([
    "definition", "motive", "check"
  ]);

  for( const sInvalid of [
    "{#s-abc12} too short",
    "{#s-abc1234} too long",
    "{#s-Abc123} uppercase"
  ]){
    expect( faAt( sInvalid )).toMatchObject({
      sId: null,
      bMalformed: true
    });
  }
  expect( faAt( "{#s-aaaaaa without a closing brace" )).toMatchObject({
    sId: "s-aaaaaa",
    bClosed: false,
    bMalformed: true
  });

  const sText = "{#s-aaaaaa} first statement {#m-bbbbbb} second statement";
  const aCtx = { sPath: "specs/example.md", vnLineStart: [ 0 ] };
  const aBlock = {
    sText,
    sKind: "bullet",
    nBlock: 4,
    vaSeg: [{ nStart: 0, nLine: 0, nCol: 0 }]
  };
  const vnMarker = Array.from( sText.matchAll( /\{#/g ), ( aMatch ) => aMatch.index );
  const aFirst = faMarkerAt( aCtx, aBlock, vnMarker, 0 );
  const aSecond = faMarkerAt( aCtx, aBlock, vnMarker, 1 );

  expect( aFirst.sText ).toBe( "first statement" );
  expect( aFirst.sText ).not.toContain( "second statement" );
  expect( aSecond.sText ).toBe( "second statement" );
});
