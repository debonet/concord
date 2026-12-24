"use strict";

const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { faQueryHashOperations } = require( "../scripts/query-hashes.js" );
const { fzHashes, fzCompareMarkerPlace } = faQueryHashOperations({ faModel });
const { faParser } = require( "../../artifact-model/scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../../artifact-model/scripts/artifact-reference-syntax.js"
);
const faParseSpecForExpected = faParser({
  aMarkdownStructure, aReferenceSyntax
}).faParseSpec;

// @proves s-kyro7r
// @proves s-95ao2f
// @proves s-9d7b4a
/* {#ut-e4pwyl} */ test( "hash table output includes unique ids in path and line order", () => {
  const vaSpec = [
    {
      sPath: "specs/z.md",
      sText: [
        "# Z", "", "* {#m-z00004} A motive.",
        "* {#g-z00005 for=fixer} A guide.",
        "* {#i-z00006} **Do:** open it. **Look for:** a widget.", ""
      ].join( "\n" )
    },
    {
      sPath: "specs/a.md",
      sText: [
        "# A", "", "* {#p-a00002 >packages/*/specs/} Child projects.",
        "* {#d-a00003} **Widget** — a part.",
        "* {#s-a00001} A rule.", "* {#s-a00007} One duplicate.", ""
      ].join( "\n" )
    },
    {
      sPath: "specs/b.md",
      sText: "# B\n\n* {#s-a00007} The same id in another spec.\n"
    }
  ];
  const aReader = { fvaSpec: () => vaSpec, aParseCache: undefined };
  const vaOutput = [];

  expect( fzHashes( aReader, ( sText ) => vaOutput.push( sText ))).toBe( 0 );
  const aParsedA = faParseSpecForExpected( vaSpec[ 1 ]);
  const aParsedZ = faParseSpecForExpected( vaSpec[ 0 ]);
  const fsExpected = ( aParsed, sId ) => {
    const aMarker = aParsed.vaMarker.find(( aEntry ) => aEntry.sId === sId );
    return aMarker.sId + " " + aMarker.sHash + " " + aMarker.sPath + "\n";
  };

  expect( vaOutput ).toEqual([
    fsExpected( aParsedA, "p-a00002" )
      + fsExpected( aParsedA, "d-a00003" )
      + fsExpected( aParsedA, "s-a00001" )
      + fsExpected( aParsedZ, "m-z00004" )
      + fsExpected( aParsedZ, "g-z00005" )
      + fsExpected( aParsedZ, "i-z00006" )
  ]);
});

// @proves s-kyro7r
/* {#ut-7qbs3y} */ test( "hash table marker ordering uses path before line", () => {
  const aLaterPath = { sPath: "specs/b.md", nLine: 1, nOffset: 0 };
  const aLaterLine = { sPath: "specs/a.md", nLine: 4, nOffset: 0 };
  const aEarlierLine = { sPath: "specs/a.md", nLine: 2, nOffset: 9 };

  expect( [ aLaterPath, aLaterLine, aEarlierLine ]
    .sort( fzCompareMarkerPlace )
  ).toEqual([ aEarlierLine, aLaterLine, aLaterPath ]);
});
