"use strict";

const { faFollowsAt, fvnLineStart } = require( "../scripts/spec-map-index.js" );

// @proves s-aw5cvb
// @proves s-5un01z
/* {#ut-nrcpa4} */ test( "parses line and block guidance references at their comment", () => {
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
  expect( fParse( "// @follows malformed\n", false )).toMatchObject({
    nLine: 1, bWell: false, sId: "", sHash: ""
  });
  expect( fParse( "// an ordinary comment\n", false )).toBeNull();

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
