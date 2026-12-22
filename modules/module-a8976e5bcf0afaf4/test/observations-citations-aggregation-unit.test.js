"use strict";

const { fvaCitation } = require(
  "../scripts/observations.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);

const fvsKindForLines = ( vsLine ) => {
  let bFence = false;
  return vsLine.map(( sLine ) => {
    if( /^```/.test( sLine )){
      bFence = !bFence;
      return "fence";
    }
    return bFence ? "fence" : "paragraph";
  });
};

const fvaBlockForKind = ( vsKind ) => {
  const vaBlock = [];
  let vnLine = [];
  const fFlush = () => {
    if( vnLine.length > 0 ){ vaBlock.push({ vnLine });}
    vnLine = [];
  };
  vsKind.forEach(( sKind, nLine ) => {
    if( sKind === "fence" ){ fFlush(); return;}
    vnLine.push( nLine );
  });
  fFlush();
  return vaBlock;
};

const fvtSpanForText = ( sText ) => Array.from(
  sText.matchAll( /(`+).*?\1/g ), ( vsMatch ) => [
    vsMatch.index, vsMatch.index + vsMatch[ 0 ].length
  ]
);

const aKit = {
  fvsKindForLines,
  fvaBlockForKind,
  fvtSpanForText,
  fvnLineStart,
  fbInSpan: ( vtSpan, nPos ) => vtSpan.some(( tSpan ) => (
    nPos >= tSpan[ 0 ] && nPos < tSpan[ 1 ]
  )),
  fnLineAt,
  fvsClassForFile: ( sPath, sText ) => {
    const vsClass = Array( sText.length ).fill( "literal" );
    let nStart = 0;
    sText.split( "\n" ).forEach(( sLine ) => {
      if( sLine.trimStart().startsWith( "//" )){
        for( let n = nStart; n < nStart + sLine.length; n++ ){
          vsClass[ n ] = "m";
        }
      }
      nStart += sLine.length + 1;
    });
    return vsClass;
  }
};

const faFile = ( sPath, sText ) => ({ sPath, sText });

// @proves s-h01tkj
// @proves s-gk0bmt
/* {#ut-4e63a8} */ test( "citation aggregation reads declared sources, skips absent rules, and sorts results", () => {
  const aCode = faFile(
    "src/app.js",
    "// [o-ffffff]\nconst sHidden = \"[o-gggggg]\";\n"
  );
  const aInput = {
    vaSpec: [
      faFile( "spec/z.md", "[o-zzzzzz] and `[o-cccccc]`\n```md\n[o-dddddd]\n```\n" ),
      faFile( "spec/a.md", "[o-aaaaaa]\n" )
    ],
    vaRules: [
      faFile( "AGENTS.md", "[o-bbbbbb]\n" ),
      faFile( "CLAUDE.md", null )
    ],
    sPathObs: "observations.md",
    sTextObs: "[o-eeeeee]\n",
    vaCode: [ aCode ],
    vaOther: [ faFile( "unlisted.md", "[o-hhhhhh]\n" )]
  };

  const vaCitation = fvaCitation( aInput, aKit );
  expect( vaCitation.map(( aCitation ) => [
    aCitation.sPath, aCitation.nLine, aCitation.sId, aCitation.bRules
  ])).toEqual([
    [ "AGENTS.md", 1, "o-bbbbbb", true ],
    [ "observations.md", 1, "o-eeeeee", false ],
    [ "spec/a.md", 1, "o-aaaaaa", false ],
    [ "spec/z.md", 1, "o-zzzzzz", false ],
    [ "src/app.js", 1, "o-ffffff", false ]
  ]);
  expect( vaCitation.map(( aCitation ) => aCitation.sId )).not.toContain(
    "o-cccccc"
  );
  expect( vaCitation.map(( aCitation ) => aCitation.sId )).not.toContain(
    "o-dddddd"
  );
  expect( vaCitation.map(( aCitation ) => aCitation.sId )).not.toContain(
    "o-gggggg"
  );
  expect( vaCitation.map(( aCitation ) => aCitation.sId )).not.toContain(
    "o-hhhhhh"
  );
  expect( vaCitation.map(( aCitation ) => aCitation.sLine )).toEqual([
    "AGENTS.md:1  o-bbbbbb",
    "observations.md:1  o-eeeeee",
    "spec/a.md:1  o-aaaaaa",
    "spec/z.md:1  o-zzzzzz",
    "src/app.js:1  o-ffffff"
  ]);
});
