"use strict";

const { faLegacy } = require( "../scripts/concord-overlay.js" );

// @proves s-yecw0i
// @proves s-i13kgq
// @proves s-n6yjkn
/* {#ut-mo6dpk} */ test( "legacy sidecar directives become a file-wide insertion hunk", () => {
  const sTarget = "first\nsecond\n";
  const sDirectives = [
    "@implements s-abcdef@1234567",
    "",
    "@tested-by #ut-abcdef",
    "@checks #i-abcdef",
    "@follows #g-abcdef",
    ""
  ].join( "\n" );
  const aOverlay = faLegacy(
    sTarget, "src/artifact.json", "src/artifact.json.concord", sDirectives
  );
  const vsDirective = [
    "@implements s-abcdef@1234567",
    "@tested-by #ut-abcdef",
    "@checks #i-abcdef",
    "@follows #g-abcdef"
  ];
  expect( aOverlay.bOk ).toBe( true );
  expect( aOverlay.bLegacy ).toBe( true );
  expect( aOverlay.sDiff ).toBe([
    "--- a/src/artifact.json",
    "+++ b/src/artifact.json",
    "@@ -0,0 +1,4 @@",
    ...vsDirective.map(( sLine ) => "+" + sLine),
    ""
  ].join( "\n" ));
  expect( aOverlay.sText ).toBe( vsDirective.join( "\n" ) + "\n" + sTarget );
  expect( aOverlay.vnLineMap ).toEqual([ null, null, null, null, 1, 2 ]);
  expect( aOverlay.vaDirective.map(( aLine ) => aLine.nSidecarLine )).toEqual([
    1, 3, 4, 5
  ]);
  expect( aOverlay.vaDirective.map(( aLine ) => aLine.nVirtualLine )).toEqual([
    1, 2, 3, 4
  ]);
  expect( sTarget ).toBe( "first\nsecond\n" );
});
