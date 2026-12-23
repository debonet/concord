"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

const fDepsHtml = () => ({
  fsNormal: ( sText ) => sText,
  fsPosix: ( sPath ) => sPath,
  fvnLineStart: ( vsLine ) => vsLine.reduce(( vnStart, sLine, n ) => {
    vnStart.push( n === 0 ? 0 : vnStart[ n - 1 ] + vsLine[ n - 1 ].length + 1 );
    return vnStart;
  }, []),
  fnLineAt: ( vnLineStart, nAt ) => {
    let nLine = 0;
    while( nLine + 1 < vnLineStart.length && vnLineStart[ nLine + 1 ] <= nAt ){
      nLine++;
    }
    return nLine;
  }
});

// @proves s-zney60
/* {#it-vwhriu} */ test( "HTML code-reference method extracts valid and malformed directives", () => {
  const fHtml = fCreateHtml( fDepsHtml() );
  const vaReference = fHtml.fvaCodeReference({
    sPath: "src/page.html",
    sText: "<!-- @implements s-abc123@1234567 -->\n"
      + "<!-- @implements s-def456 -->\n"
      + "<p><!-- @tested-by #ut-abc123 --></p>\n"
      + "<!-- @checks -->\n"
      + "<!--\n@implements s-abc123@1234567\n-->"
  });

  expect( vaReference.map(({ sKind, sTarget, sStamp, bWell }) => ({
    sKind, sTarget, sStamp, bWell
  }))).toEqual([
    { sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: true },
    { sKind: "implements", sTarget: "s-def456", sStamp: "", bWell: true },
    { sKind: "tested-by", sTarget: "#ut-abc123", sStamp: "", bWell: false },
    { sKind: "checks", sTarget: "", sStamp: "", bWell: false },
    { sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: false }
  ]);
});
