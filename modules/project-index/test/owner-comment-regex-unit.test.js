"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { aFormLink, aFormGuard } = require(
  "../scripts/test-directive-syntax.js"
);
const { aFormImplements } = require(
  "../scripts/implementation-directive-syntax.js"
);

const faParseOwners = ( sText ) => {
  const aLanguage = {
    faHeader: () => ({ nLineCode: 0, nLineDoc: 0 }),
    freCallWrapper: () => null,
    fsDirectiveLine: ( sLine ) => sLine,
    fbDirectiveGapLine: () => false,
    ftComments: ({ sText: sSource }) => [
      Array.from( sSource.matchAll( /^\s*\/\/.*$/gm ), ( aMatch ) => (
        aMatch.index + aMatch[ 0 ].indexOf( "//" )
      )), []
    ],
    fvaTestUnit: () => []
  };
  const ftMaskForPath = ( sSource ) => {
    const anComment = Array.from(
      sSource.matchAll( /^\s*\/\/.*$/gm ), ( aMatch ) => (
        aMatch.index + aMatch[ 0 ].indexOf( "//" )
      )
    );
    const vch = sSource.split( "" );
    anComment.forEach(( nStart ) => {
      let nEnd = sSource.indexOf( "\n", nStart );
      if( nEnd < 0 ){ nEnd = sSource.length;}
      for( let n = nStart; n < nEnd; n++ ){ vch[ n ] = " ";}
    });
    return [ vch.join( "" ), new Set( anComment ) ];
  };
  const aParser = faTestSourceParser({
    ftMaskForPath,
    fvnLineStart,
    faLanguageForPath: () => aLanguage,
    fnLineAt,
    aFormLink,
    aFormGuard,
    aFormImplements,
    fvaRegionScope: ( vaRef ) => vaRef,
    reRunLine: /^\s*\$\$\$CONCORD\$\$\$\s*@(?:spec|proves|guards|implements)/,
    reOwnerText: /^\s*@spec/,
    reOwnerLine: /^\s*\$\$\$CONCORD\$\$\$ @spec\s+(\S+\.md)\s*$/,
    reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @(?:proves|guards)\s+(\S+)\s+part=(\S+)\s*$/,
    vtKindMisplacedInTest: [],
    fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
  });
  return aParser.faParseTest({ sPath: "test/owner.test.js", sText }).vaOwner;
};

// @proves s-98jxk4
// @proves s-5un01z
/* {#ut-7bdl6q} */ test( "owner directives accept only whole JavaScript comment lines naming Markdown specs", () => {
  const vaOwner = faParseOwners([
    "// @spec specs/a.md",
    "// @tested-by test/a.test.js",
    "/* @spec specs/a.md */",
    "// @spec",
    "// @spec specs/a.txt",
    "// @spec specs/a.md trailing",
    ""
  ].join( "\n" ));

  expect( vaOwner ).toHaveLength( 4 );
  expect( vaOwner[ 0 ]).toMatchObject({
    sPathOwner: "specs/a.md", sText: "// @spec specs/a.md"
  });
  expect( vaOwner.slice( 1 ).every(( aOwner ) => (
    aOwner.sPathOwner === null
  ))).toBe( true );
});
