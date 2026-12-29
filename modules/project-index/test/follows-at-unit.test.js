"use strict";

const { faGuidanceReferenceAnalysis } = require(
  "../scripts/guidance-reference-analysis.js"
);
const { faGuidanceReferenceAt } = require( "../scripts/guidance-reference-at.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { aFollowsSyntax } = require( "../scripts/guidance-reference-syntax.js" );

// @spec modules/concord-core/specs/guidance-reference-analysis.md
// @proves s-8m4p2v
// @proves s-4q7j6n
/* {#ut-nrcpa4} */ test( "parses line and block guidance references at their comment", () => {
  const { faFollowsAt } = faGuidanceReferenceAnalysis({
    faLanguageForPath: ( sPath ) => sPath.endsWith( ".sh" ) ? {
      fsDirectiveLine: ( sLine, nColumn ) => sLine.slice( 0, nColumn )
        + "//" + sLine.slice( nColumn + 1 )
    } : null
  });
  const fParse = ( sText, bBlock ) => {
    const aFile = { sPath: "src/guide.js", sText };
    const vnLineStart = fvnLineStart( sText.split( "\n" ));
    const nComment = sText.indexOf( bBlock ? "/*" : "//" );
    return faFollowsAt( aFile, vnLineStart, nComment, bBlock );
  };

  expect( fParse( "const value = 1;\n// @follows g-abc123@abcdef1\n", false ))
    .toMatchObject({
      nLine: 2, bWell: true, sId: "g-abc123", sHash: "abcdef1"
    });
  expect( fParse( "/* @follows g-def456@123abcd */\n", true ))
    .toMatchObject({
      nLine: 1, bWell: true, sId: "g-def456", sHash: "123abcd"
    });
  expect( fParse( "const value = 1;\n// @follows malformed\n", false ))
    .toMatchObject({
    nLine: 2, bWell: false, sId: "", sHash: ""
  });
  expect( fParse( "// an ordinary comment\n", false )).toBeNull();

  const sDefaultText = "// @follows g-def001@abcdef0\n";
  expect( faGuidanceReferenceAt()(
    { sPath: "src/default.js", sText: sDefaultText },
    fvnLineStart( sDefaultText.split( "\n" )), 0, false
  )).toMatchObject({
    sPath: "src/default.js", nLine: 1, bWell: true,
    sId: "g-def001", sHash: "abcdef0"
  });

  [
    [ "src/guide.ts", "// @follows g-type01@1234567\n", false, "//" ],
    [ "src/guide.rs", "// @follows g-rust01@abcdef0\n", false, "//" ],
    [ "src/guide.sh", "# @follows g-bash01@1020304\n", false, "#" ],
    [ "src/guide.css", "/* @follows g-css001@a0b0c0d */\n", true, "/*" ]
  ].forEach(([ sPath, sText, bBlock, sOpener ]) => {
    const vnLineStart = fvnLineStart( sText.split( "\n" ));
    const aRef = faFollowsAt({ sPath, sText }, vnLineStart,
      sText.indexOf( sOpener ), bBlock );
    expect( aRef ).toMatchObject({
      sPath,
      nLine: 1,
      bWell: true,
      sId: expect.stringMatching( /^g-/ ),
      sHash: expect.stringMatching( /^[0-9a-f]{7}$/ )
    });
  });
});

// @proves s-5un01z
/* {#ut-8lvn3w} */ test( "guidance directive forms match their comment syntax", () => {
  expect( aFollowsSyntax.reText.test( "  @follows" )).toBe( true );
  expect( aFollowsSyntax.reLine.test( "$$$CONCORD$$$ @follows g-abc123@abcdef1" ))
    .toBe( true );
  expect( aFollowsSyntax.reBlock.test( "$$$CONCORD$$$ @follows g-abc123@abcdef1" ))
    .toBe( true );
  expect(Array.from( aFollowsSyntax.reLoose.exec(
    "@follows g-abc123@abcdef1"
  ))).toEqual([ "@follows g-abc123@abcdef1", "g-abc123", "abcdef1" ]);
});
