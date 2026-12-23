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

const fReaderHtml = () => fCreateHtml( fDepsHtml());

// @proves s-1j5z4y
/* {#ut-kdi3xm} */ test( "HTML scanner ignores attribute and raw-element contents", () => {
  const sText = "<!-- before -->"
    + "<div title=\"<!-- @follows g-attribute@1234567 -->\">text</div>"
    + "<script>const s = \"<!-- string -->\"; "
    + "<!-- @follows g-script@1234567 --></scripture><!-- still raw -->"
    + "</SCRIPT><!-- after script -->"
    + "<style>.x { content: \"<!-- string -->\"; }"
    + "<!-- @follows g-style@1234567 --></style-sheet><!-- still raw -->"
    + "</STYLE><!-- after style -->";
  const aHtml = fCreateHtml.faHtmlForText( sText );
  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => sText.slice( nStart, nEnd )))
    .toEqual([ "<!-- before -->", "<!-- after script -->", "<!-- after style -->" ]);
  expect( fCreateHtml.faHtmlForText(
    "<script><!-- @follows g-unclosed@1234567 -->"
  ).vtComment ).toEqual([]);
});

// @proves s-2nnztd
// @proves s-x6hqft
/* {#ut-uzy3ll} */ test( "HTML comment extraction distinguishes standalone, inline and multiline comments",
() => {
  const sText = "<!-- @implements s-abc123@1234567 -->\n"
    + "<p><!-- @tested-by #ut-abc123 --></p>\n"
    + "<!--\n@checks i-abc123@1234567\n-->\n";
  expect( fCreateHtml.fvaCommentForHtml( sText, fDepsHtml() )).toEqual([
    expect.objectContaining({
      nLine: 0, bAlone: true, sBody: "@implements s-abc123@1234567"
    }),
    expect.objectContaining({
      nLine: 1, bAlone: false, sBody: "@tested-by #ut-abc123"
    }),
    expect.objectContaining({
      nLine: 2, bAlone: false, sBody: "@checks i-abc123@1234567"
    })
  ]);
});

// @proves s-zney60
/* {#ut-exphnw} */ test( "HTML directive parsing preserves malformed directives and marks them invalid", () => {
  const fDirective = fCreateHtml.faDirectiveForHtml;
  expect( fDirective( "src/page.html", {
    nLine: 3, bAlone: true, sBody: "@implements s-abc123@1234567",
    sText: "<!-- @implements s-abc123@1234567 -->"
  }, "implements", ( sPath ) => sPath )).toEqual({
    sPath: "src/page.html", nLine: 4, sKind: "implements",
    sTarget: "s-abc123", sStamp: "1234567", bWell: true,
    sText: "<!-- @implements s-abc123@1234567 -->"
  });
  expect( fDirective( "src/page.html", {
    nLine: 5, bAlone: true, sBody: "@implements",
    sText: "<!-- @implements -->"
  }, "implements", ( sPath ) => sPath )).toMatchObject({
    sTarget: "", sStamp: "", bWell: false
  });
  expect( fDirective( "src/page.html", {
    nLine: 6, bAlone: true, sBody: "@follows g-abc123@1234567",
    sText: "<!-- @follows g-abc123@1234567 -->"
  }, "implements", ( sPath ) => sPath )).toBe( null );
});

// @proves s-jsskax
/* {#ut-u79xzy} */ test( "HTML comment classification marks comment text but not markup attributes", () => {
  const fHtml = fReaderHtml();
  const sText = "<!-- @implements s-abc123@1234567 --><p title=\"<!-- no -->\">"
    + "x</p><!-- another comment -->";
  const vsClass = fHtml.fvsClass( "src/page.html", sText );
  expect( vsClass[ sText.indexOf( "@implements" )]).toBe( "m" );
  expect( vsClass[ sText.indexOf( "no" )]).toBe( "c" );
  expect( vsClass[ sText.indexOf( "another comment" )]).toBe( "m" );
});

// @proves s-zney60
/* {#ut-yy1u8a} */ test( "HTML code-reference reader rejects directives sharing or spanning lines", () => {
  const vaReference = fReaderHtml().fvaCodeReference({
    sPath: "src/page.html",
    sText: "<!-- @implements s-abc123@1234567 -->\n"
      + "<!-- @checks i-abc123@1234567 --> <!-- adjacent text -->\n"
      + "<!--\n@tested-by test/page.test.js\n-->"
  });

  expect( vaReference.map(({ sKind, sTarget, sStamp, bWell }) => ({
    sKind, sTarget, sStamp, bWell
  }))).toEqual([
    { sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: true },
    { sKind: "checks", sTarget: "i-abc123", sStamp: "1234567", bWell: false },
    { sKind: "tested-by", sTarget: "test/page.test.js", sStamp: "", bWell: false }
  ]);
});

// @proves s-zney60
/* {#ut-2bprj0} */ test( "HTML follows reading returns valid and malformed follows directives", () => {
  const fHtml = fReaderHtml();
  expect( fHtml.fvaFollows({
    sPath: "src/page.html",
    sText: "<!-- @follows g-abc123@7654321 -->\n"
      + "<p><!-- @follows g-abc123@7654321 --></p>"
  })).toEqual([
    expect.objectContaining({
      sPath: "src/page.html", nLine: 1, sId: "g-abc123", sHash: "7654321",
      bWell: true
    }),
    expect.objectContaining({
      sPath: "src/page.html", nLine: 2, sId: "g-abc123", sHash: "7654321",
      bWell: false
    })
  ]);
});
