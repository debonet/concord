"use strict";

const { faEntryForHeading } = require( "../scripts/observation-entries.js" );

const aKit = {
  faMarkerForId: ( sId ) => sId === "s-zzz999"
    ? null
    : ({ sId, sHash: "1234567" }),
  fsTypeLine: ( sType ) => sType === "g" ? "guidance (g)" : sType,
  fbBodyInSpec: () => false
};

const faEntry = ( sHeading ) => faEntryForHeading({
  sPath: "observations.md",
  vsLine: [ "## " + sHeading ],
  vnLineStart: [ 0 ]
}, 0, aKit );

// @proves s-5ydvru
// @proves s-2bgqv8
// @proves s-pq2erf
// @proves s-cdycib
// @proves s-oe1217
/* {#ut-pchr40} */ test( "observation target and title errors are distinguished", () => {
  expect( faEntry(
    "{#o-abc123 >s-aaa111,i-bbb222} Valid targets"
  ).sReason ).toBe( null );
  expect( faEntry(
    "{#o-abc123 >s-aaa111, i-bbb222} Invalid spacing"
  ).sReason ).toBe( "target list in another form" );
  expect( faEntry(
    "{#o-abc123 >g-aaa111} Wrong target type"
  ).sReason ).toBe( "target g-aaa111 names a line of type guidance (g)" );
  expect( faEntry(
    "{#o-abc123 >s-zzz999} Unresolved target"
  ).sReason ).toBe( "target s-zzz999 does not resolve" );
  expect( faEntry(
    "{#o-abc123 >s-aaa111,s-aaa111} Duplicate target"
  ).sReason ).toBe( "target s-aaa111 named twice" );
  expect( faEntry( "{#o-abc123}   " ).sReason ).toBe( "empty title" );
});

// @proves s-733el5
/* {#ut-0r3b9q} */ test( "an observation heading without a marker is malformed", () => {
  expect( faEntry( "Unmarked heading" ).sReason )
    .toBe( "heading does not open with an observation marker" );
});
