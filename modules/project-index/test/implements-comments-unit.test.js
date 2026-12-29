"use strict";

const {
  aFormImplements, aFormTestedBy, aFormChecks
} = require( "../scripts/implementation-directive-syntax.js" );
const {
  reText: reImplementsText,
  reLine: reImplementsLine,
  reLoose: reImplementsLoose
} = aFormImplements;

// @proves s-wu4wc8
// @proves s-5un01z
/* {#ut-3hkq1h} */ test( "implementation directive patterns recognize the JavaScript comment form", () => {
  const sPayload = "@implements s-abc123@abcdef1";
  expect( reImplementsText.test( sPayload )).toBe( true );
  expect( reImplementsText.test( "@tested-by test/a.test.js" )).toBe( false );
  expect( Array.from( reImplementsLine.exec( "$$$CONCORD$$$ " + sPayload ))).toEqual([
    "$$$CONCORD$$$ " + sPayload,
    "s-abc123",
    "abcdef1"
  ]);
  expect( reImplementsLine.test( "$$$CONCORD$$$ " + sPayload + " trailing" )).toBe( false );
  expect( Array.from( reImplementsLoose.exec( sPayload ))).toEqual([
    sPayload,
    "s-abc123",
    "abcdef1"
  ]);
  expect( Array.from( reImplementsLoose.exec( "@implements s-abc123@ghijk" ))).toEqual([
    "@implements s-abc123@",
    "s-abc123",
    ""
  ]);
});

// @proves s-c7n91p
/* {#ut-etclgw} */ test( "the implements directive form exports its declared fields", () => {
  expect( Object.keys( aFormImplements ).sort() ).toEqual([
    "bGuard", "reLine", "reLoose", "reText"
  ]);
  expect( aFormImplements.bGuard ).toBe( false );
});

// @proves s-c7n91p
// @proves s-0nbv3q
/* {#ut-g9zsj9} */ test( "the tested-by directive form exports its declared fields", () => {
  expect( Object.keys( aFormTestedBy ).sort() ).toEqual([
    "bGuard", "reLine", "reLoose", "reText"
  ]);
  expect( aFormTestedBy.bGuard ).toBe( false );
  expect( aFormTestedBy.reText.test( "@tested-by #ut-abc123" )).toBe( true );
  expect( aFormTestedBy.reLine.test( "$$$CONCORD$$$ @tested-by #ut-abc123" ))
    .toBe( true );
  expect( aFormTestedBy.reLoose.test( "// @tested-by #ut-abc123" ))
    .not.toBeNull();
});

// @proves s-c7n91p
/* {#ut-ucjscx} */ test( "the checks directive form exports its declared fields", () => {
  expect( Object.keys( aFormChecks ).sort() ).toEqual([
    "bGuard", "reLine", "reLoose", "reText"
  ]);
  expect( aFormChecks.bGuard ).toBe( false );
});
