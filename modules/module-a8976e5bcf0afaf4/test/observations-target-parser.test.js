"use strict";

const {
  faTargetParsed, vtReasonForTarget, reTarget
} = require( "../scripts/observations.js" );
const { fsReasonForTargets } = require( "../scripts/observation-entries.js" );

const faKit = ( aMarkerForId = () => ({ sId: "s-abc123" })) => ({
  faMarkerForId: jest.fn( aMarkerForId ),
  fsTypeLine: ( sType ) => ({ s: "statement (s)", i: "hand check (i)" }[ sType ]
    || `guidance (${sType})`)
});

// @proves s-k9m4v2
// @proves s-q8d2nm
/* {#ut-u883f0} */ test( "target syntax recognizes optional seven-digit stamps", () => {
  expect( Array.from( "s-abc123".match( reTarget ))).toEqual([
    "s-abc123", "s-abc123", "s", undefined
  ]);
  expect( Array.from( "i-def456@a1b2c3d".match( reTarget ))).toEqual([
    "i-def456@a1b2c3d", "i-def456", "i", "a1b2c3d"
  ]);

  for( const sTarget of [
    "s-abc12", "S-abc123", "s-abc123@abcdefg", "s-abc123 ", ""
  ]){
    expect( sTarget.match( reTarget )).toBeNull();
  }
});

// @proves s-q8d2nm
// @proves s-v4j8pk
// @proves s-k9m4v2
/* {#ut-1kfpeb} */ test( "parses supported target ids and stamps, and rejects malformed forms", () => {
  const aMarker = { sId: "s-abc123" };
  const aKit = faKit(( sId ) => aMarker);
  expect( faTargetParsed( "s-abc123", aKit )).toEqual({
    sTarget: "s-abc123", bForm: true, sId: "s-abc123", sType: "s",
    sStamp: null, aMarker
  });
  expect( faTargetParsed( "i-def456@a1b2c3d", aKit )).toEqual({
    sTarget: "i-def456@a1b2c3d", bForm: true, sId: "i-def456",
    sType: "i", sStamp: "a1b2c3d", aMarker
  });
  expect( aKit.faMarkerForId.mock.calls.map(([ sId ]) => sId ))
    .toEqual([ "s-abc123", "i-def456" ]);

  for( const sTarget of [
    "s-abc12", "S-abc123", "s-abc123@abcdefg", "s-abc123 ", ""
  ]){
    expect( faTargetParsed( sTarget, aKit )).toEqual({
      sTarget, bForm: false, sId: null, sType: null, sStamp: null
    });
  }
  expect( aKit.faMarkerForId ).toHaveBeenCalledTimes( 2 );
});

// @proves s-v4j8pk
/* {#ut-u50k9h} */ test( "target validation rejects unsupported types, unresolved ids and duplicates", () => {
  const aUnsupported = faTargetParsed( "g-abc123", faKit());
  expect( vtReasonForTarget[ 0 ][ 0 ]( aUnsupported )).toBe( true );
  expect( vtReasonForTarget[ 0 ][ 1 ]( aUnsupported, faKit()))
    .toBe( "target g-abc123 names a line of type guidance (g)" );

  const aUnresolved = faTargetParsed( "s-def456", faKit(() => null));
  expect( vtReasonForTarget[ 1 ][ 0 ]( aUnresolved )).toBe( true );
  expect( vtReasonForTarget[ 1 ][ 1 ]( aUnresolved ))
    .toBe( "target s-def456 does not resolve" );

  const aFirst = faTargetParsed( "s-abc123", faKit());
  const aDuplicate = faTargetParsed( "s-abc123@0123456", faKit());
  expect( vtReasonForTarget[ 2 ][ 0 ](
    aDuplicate, 1, [ aFirst, aDuplicate ]
  )).toBe( true );
  expect( vtReasonForTarget[ 2 ][ 1 ]( aDuplicate ))
    .toBe( "target s-abc123 named twice" );
});

// @proves s-k9m4v2
/* {#ut-7m4r2x} */ test( "strict target validation rejects stamped specification references", () => {
  const aStampedSpec = {
    bForm: true, sId: "s-abc123", sType: "s", sStamp: "0123456"
  };
  expect( fsReasonForTargets([ aStampedSpec ], {
    fbLegacySpecificationLinkHashes: () => false,
    faMarkerForId: () => ({ sId: "s-abc123" }),
    fsTypeLine: () => "statement"
  })).toBe( "hash-qualified specification reference is no longer supported" );
});
