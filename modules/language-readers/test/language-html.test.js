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

// @proves s-g6sic0
/* {#it-tf1cdy} */ test( "HTML dependency parser returns external source references", () => {
  const sText = "<script src='./app.js'></script>\n"
    + "<link rel='stylesheet' href='./site.css'>";
  const aResult = fReaderHtml().fvaDependencies({
    sPath: "src/index.html", sText
  });
  expect( aResult.vaDependency.map(( aItem ) => aItem.sSpecifier )).toEqual([
    "./app.js", "./site.css"
  ]);
});
const fReaderHtml = () => fCreateHtml( fDepsHtml() );

// @proves s-g6sic0
/* {#it-v78b0q} */ test( "HTML dependency reader returns source references without path resolution", () => {
  const aResult = fCreateHtml( fDepsHtml() ).fvaDependencies({
    sPath: "src/page.html",
    sText: "<script src='../app.js'></script><link rel='stylesheet' href='../site.css'>"
  });
  expect( aResult.vaDependency.map(( aItem ) => aItem.sSpecifier )).toEqual([
    "../app.js", "../site.css"
  ]);
});

// @proves s-zsxa7g
/* {#it-i0oug3} */ test.each([
  [ "comments and whitespace", "\n <!-- note --> <p> alpha\n beta </p> <!-- end --> \n",
    "<p> alpha beta </p>" ],
  [ "comment-like attribute and raw text", "<p title=\"<!-- text -->\">  alpha </p>"
    + "<script><!-- text -->  x</script>",
    "<p title=\"<!-- text -->\"> alpha </p><script><!-- text --> x</script>" ],
  [ "no comments", "  <main>  ready </main>  ", "<main> ready </main>" ]
])( "HTML normalization removes comments and collapses whitespace: %s", (
  sCase, sText, sExpected
) => {
  const fHtml = fCreateHtml({
    ...fDepsHtml(), fsNormal: ( sSource ) => sSource.replace( /\s+/g, " " ).trim()
  });
  expect( fHtml.fsNormal( "page.html", sText )).toBe( sExpected );
});

// @proves s-g6sic0
/* {#it-n0betx} */ test( "HTML dependency reading captures script and stylesheet targets outside comments", () => {
  const sText = "<!-- <script src=\"./comment.js\"></script> -->\n"
    + "<script src=\"./app.js\"></script>\n"
    + "<link rel=\"stylesheet\" href=\"./site.css\">\n"
    + "<link rel=\"icon\" href=\"./icon.png\">\n"
    + "<script>const s = \"./inline.js\";</script>";
  expect( fReaderHtml().fvaDependencies({ sPath: "src/index.html", sText })).toEqual({
    bParsed: true,
    vaDependency: [
      { sSpecifier: "./app.js", nLine: 2, sKind: "HTML script src" },
      { sSpecifier: "./site.css", nLine: 3, sKind: "HTML stylesheet href" }
    ],
    vaUnexamined: []
  });
});

// @proves s-qb233y
/* {#it-ybyfyx} */ test( "HTML header ends at first code outside comments and doctype", () => {
  const fHtml = fReaderHtml();
  expect( fHtml.faHeader({
    sText: "<!-- note -->\n<!DOCTYPE html>\n<p>body</p>"
  })).toEqual({ nLineCode: 2, nLineDoc: 0 });
  expect( fHtml.faHeader({
    sText: "\n<!-- note -->\n<!DOCTYPE html>"
  })).toEqual({ nLineCode: Infinity, nLineDoc: 0 });
  expect( fHtml.faHeader({
    sText: "<!-- note -->\n<div>code</div>\n<!DOCTYPE html>"
  })).toEqual({ nLineCode: 1, nLineDoc: 0 });
});

// @proves s-2moieq
// @proves s-37d7y5
/* {#it-820pnm} */ test( "HTML comment scanning excludes raw-text and attribute contents", () => {
  const sText = "<!-- outside -->"
    + "<p title=\"<!-- attribute -->\">text</p>"
    + "<script><!-- script -->const s = \"<!-- string -->\";</script>"
    + "<style><!-- style --></style>"
    + "<!-- unterminated";
  const aHtml = fCreateHtml.faHtmlForText( sText );
  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => sText.slice( nStart, nEnd )))
    .toEqual([ "<!-- outside -->", "<!-- unterminated" ]);
});

// @proves s-1j5z4y
/* {#it-lu8l5t} */ test( "HTML raw-text end tags require the complete tag name", () => {
  const sText = "<script>const x = 1;</scripture><!-- still raw -->"
    + "</script><!-- outside script -->"
    + "<style>.x { color: red }</style-sheet><!-- still raw -->"
    + "</style><!-- outside style -->";
  const aHtml = fCreateHtml.faHtmlForText( sText );
  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => sText.slice( nStart, nEnd )))
    .toEqual([ "<!-- outside script -->", "<!-- outside style -->" ]);
});

// @proves s-1j5z4y
/* {#it-xo6bsa} */ test( "HTML tag scanning ignores comment-like text in attributes and raw content", () => {
  const sText = "<div title=\"<!-- attribute -->\" data-x='<!-- attribute -->'>body</div>"
    + "<script><!-- script -->const s = \"<!-- JavaScript -->\";</script>"
    + "<style><!-- style -->.x { content: \"<!-- CSS -->\"; }</style>";
  expect( fCreateHtml.faHtmlForText( sText ).vtComment ).toEqual( [] );
});

// @proves s-1j5z4y
/* {#it-ixeity} */ test( "HTML scanner reads comments only outside attributes and raw text", () => {
  const sText = "<div title=\"<!-- attribute -->\" data-x='<!-- attribute -->'>body</div>"
    + "<script>const s = \"<!-- script string -->\"; <!-- script text -->"
    + "</script><style>.x { content: \"<!-- style string -->\"; }"
    + "<!-- style text --></style><!-- outside -->";
  const aHtml = fCreateHtml.faHtmlForText( sText );
  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => sText.slice( nStart, nEnd )))
    .toEqual([ "<!-- outside -->" ]);
});

// @proves s-1j5z4y
/* {#it-cj4jhz} */ test( "HTML scanner excludes directives inside attributes and raw elements", () => {
  const sText = "<!-- @follows g-outside@1234567 -->"
    + "<div title=\"<!-- @follows g-attribute@1234567 -->\">text</div>"
    + "<script><!-- @follows g-script@1234567 -->const x = 1;</scripture>"
    + "<!-- @follows g-script-taglike@1234567 --> still raw</script>"
    + "<style><!-- @follows g-style@1234567 -->.x { color: red }</style-sheet>"
    + "<!-- @follows g-style-taglike@1234567 --> still raw</style>";
  const aHtml = fCreateHtml.faHtmlForText( sText );
  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => sText.slice( nStart, nEnd )))
    .toEqual([ "<!-- @follows g-outside@1234567 -->" ]);
});

// @proves s-zney60
/* {#it-rq6hum} */ test( "HTML code-reference reading returns code directives, including malformed ones", () => {
  const fHtml = fReaderHtml();
  const vaReference = fHtml.fvaCodeReference({
    sPath: "src/page.html",
    sText: "<!-- @implements s-abc123@1234567 -->\n"
      + "<p><!-- @tested-by #ut-abc123 --></p>\n"
      + "<!-- @checks -->\n<!-- @follows g-abc123@7654321 -->"
  });
  expect( vaReference.map(({ sKind, sTarget, sStamp, bWell }) => ({
    sKind, sTarget, sStamp, bWell
  }))).toEqual([
    { sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: true },
    { sKind: "tested-by", sTarget: "#ut-abc123", sStamp: "", bWell: false },
    { sKind: "checks", sTarget: "", sStamp: "", bWell: false }
  ]);
});
