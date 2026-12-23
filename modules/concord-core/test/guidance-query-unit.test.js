"use strict";

const { fsGuidance } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-trjdbr
// @proves s-3g9qus
// @proves s-1xpgsb
// @proves s-5swn88
// @proves s-zi228u
// @proves s-prcyne
/* {#ut-ec1ne6} */ test( "groups guidance by spec, shows references, and filters prompt text by audience", () => {
  const aGuide = {
    sType: "g", sPath: "specs/a.md", nLine: 4, sId: "g-guide",
    sText: "Use the parser boundary.", sFor: "fixer",
    bViaPrompt: true, bMalformed: false
  };
  const aSecond = {
    sType: "g", sPath: "specs/a.md", nLine: 9, sId: "g-architect",
    sText: "Read the contract.", sFor: "architect",
    bViaPrompt: false, bMalformed: false
  };
  const aOther = {
    sType: "g", sPath: "specs/b.md", nLine: 2, sId: "g-other",
    sText: "Keep code modular.", sFor: "fixer",
    bViaPrompt: false, bMalformed: false
  };
  const aModel = {
    vaMarker: [ aGuide, aSecond, aOther ],
    aLines: { vaFollows: [{
      sId: "g-guide", sPath: "src/one.js", nLine: 8,
      sReason: null, bStale: true
    }] }
  };
  const sBefore = JSON.stringify( aModel );

  expect( fsGuidance( aModel, [ "--guidance" ])).toBe([
    "specs/a.md",
    "  4  g-guide  fixer via=prompt  Use the parser boundary.",
    "    src/one.js:8  stale",
    "  9  g-architect  architect  Read the contract.",
    "specs/b.md",
    "  2  g-other  fixer  Keep code modular.",
    ""
  ].join( "\n" ));
  expect( fsGuidance( aModel, [ "--guidance", "--for", "fixer" ])).toBe([
    "specs/a.md",
    "  4  g-guide  fixer via=prompt  Use the parser boundary.",
    "specs/b.md",
    "  2  g-other  fixer  Keep code modular.",
    ""
  ].join( "\n" ));
  expect( JSON.stringify( aModel )).toBe( sBefore );
});
