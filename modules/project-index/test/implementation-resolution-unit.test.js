"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

// @proves s-5i9gec
// @proves s-bw4530
// @proves s-bnd071
/* {#ut-zjd1p3} */ test( "implementation references resolve current statements and report invalid targets with locations", () => {
  const sText = "The implementation reference resolves one statement.";
  const sHash = fsHashForText( sText );
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: [
        "# A", "", "* {#s-abc123} " + sText,
        "* {#g-def456} This guidance is not a specification.", ""
      ].join( "\n" )
    }],
    vaTest: [],
    vaCiter: [{
      sPath: "src/a.js",
      sText: [
        `// @implements s-abc123@${sHash}`,
        "// @implements s-abc123@0000000",
        `// @implements s-zzz999@${sHash}`,
        `// @implements g-def456@${fsHashForText( "This guidance is not a specification." )}`,
        "// @implements malformed",
        "const implementation = true;",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.vaCodeRef.map(( aRef ) => ({
    sTarget: aRef.sTarget,
    sReason: aRef.sReason,
    sId: aRef.sId,
    sPath: aRef.sPath,
    nLine: aRef.nLine
  }))).toEqual([
    {
      sTarget: "s-abc123", sReason: null, sId: "s-abc123",
      sPath: "src/a.js", nLine: 1
    },
    {
      sTarget: "s-abc123", sReason: "stale hash", sId: null,
      sPath: "src/a.js", nLine: 2
    },
    {
      sTarget: "s-zzz999", sReason: "statement id does not resolve uniquely",
      sId: null, sPath: "src/a.js", nLine: 3
    },
    {
      sTarget: "g-def456", sReason: "names a line of type guidance (g)",
      sId: null, sPath: "src/a.js", nLine: 4
    },
    {
      sTarget: "", sReason: "malformed", sId: null,
      sPath: "src/a.js", nLine: 5
    }
  ]);
});
