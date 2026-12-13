"use strict";

const { faOverlay } = require( "../scripts/concord-overlay.js" );

// @proves s-5hx2m3
// @proves s-zby0sx
// @proves s-coib03
/* {#ut-8jmugd} */ test( "sidecar diffs recognize test and implementation identity markers", () => {
  const sDiff = [
    "--- a/package.json", "+++ b/package.json", "@@ -0,0 +1,1 @@",
    "+{#t-abc123 kind=unit}", ""
  ].join( "\n" );
  const aOverlay = faOverlay( "{}\n", "package.json", "package.json.concord", sDiff );
  expect( aOverlay.bOk ).toBe( true );
  expect( aOverlay.vaDirective ).toEqual(expect.arrayContaining([
    expect.objectContaining({ sText: "{#t-abc123 kind=unit}" })
  ]));

  const aImplementationOverlay = faOverlay(
    "first\nsecond\n", "package.json", "package.json.concord", [
      "--- a/package.json", "+++ b/package.json", "@@ -0,0 +1,2 @@",
      "+@implements s-abc123@1234567", "+#im-1234abcd", ""
    ].join( "\n" )
  );
  expect( aImplementationOverlay.bOk ).toBe( true );
  expect( aImplementationOverlay.vaDirective.map(( aLine ) => aLine.sText ))
    .toEqual([ "@implements s-abc123@1234567", "#im-1234abcd" ]);
  expect( aImplementationOverlay.vnLineMap ).toEqual([ null, null, 1, 2 ]);
});
