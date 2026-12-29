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

const faParsedOwners = ( sPath, sText ) => {
  const aLanguage = {
    faHeader: ( aSource ) => ({
      nLineCode: aSource.vsLineMasked.findIndex(( sLine ) => sLine.trim() !== ""),
      nLineDoc: 0
    }),
    freCallWrapper: () => null,
    fsDirectiveLine: ( sLine ) => sLine,
    fbDirectiveGapLine: ( sLine ) => /^\s*(?:#\[|\/\/\/)/.test( sLine ),
    ftComments: ({ sText: sSource }) => [
      Array.from( sSource.matchAll( /\/\/.*$/gm ), ( aMatch ) => (
        aMatch.index + aMatch[ 0 ].indexOf( "//" )
      )), []
    ],
    fvaTestUnit: ( aSource ) => {
      if( aSource.sPath.endsWith( ".rs" )){
        return Array.from(
          aSource.sText.matchAll(/#\[test\]\s*fn\s+(\w+)\s*\(/g),
          ( aMatch ) => {
            const nName = aMatch.index + aMatch[ 0 ].lastIndexOf( aMatch[ 1 ]);
            const nStart = aMatch.index + aMatch[ 0 ].indexOf( "fn " );
            return {
              sKind: "test", sName: aMatch[ 1 ], nStart,
              nLine: aSource.sText.slice( 0, nName ).split( "\n" ).length - 1
            };
          }
        );
      }
      const reJsCall = /\b(describe|test)\s*\(\s*(["'])(.*?)\2/g;
      return Array.from( aSource.sText.matchAll( reJsCall ), ( aMatch ) => ({
        sKind: aMatch[ 1 ], sName: aMatch[ 3 ], nStart: aMatch.index,
        nLine: aSource.sText.slice( 0, aMatch.index ).split( "\n" ).length - 1
      }));
    }
  };
  const ftMaskForPath = ( sSource ) => {
    const asnComment = new Set(
      Array.from( sSource.matchAll( /\/\/.*$/gm ), ( aMatch ) => (
        aMatch.index + aMatch[ 0 ].indexOf( "//" )
      ))
    );
    const vsChar = sSource.split( "" );
    asnComment.forEach(( nStart ) => {
      const nEnd = sSource.indexOf( "\n", nStart );
      for( let n = nStart; n < ( nEnd < 0 ? sSource.length : nEnd ); n++ ){
        if( vsChar[ n ] !== "\n" ){ vsChar[ n ] = " ";}
      }
    });
    return [ vsChar.join( "" ), asnComment ];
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
    fsPosix: ( sPathInput ) => sPathInput.replaceAll( "\\", "/" )
  });
  return aParser.faParseTest({ sPath, sText }).vaOwner;
};

// @proves s-98jxk4
// @proves s-bnkk62
// @proves s-5un01z
/* {#ut-dt6qjd} */ test( "owner parser reads language comments and classifies file, block, and misplaced owners", () => {
  expect( faParsedOwners(
    "test/owner.test.js",
    "// @spec specs/file.md\n'use strict';\ntest(\"works\", () => {});\n"
  )).toContainEqual(expect.objectContaining({
    nLine: 1, sPathOwner: "specs/file.md", sPlace: "file", aCall: null
  }));

  expect( faParsedOwners(
    "test/owner.test.js",
    "'use strict';\ndescribe(\"outer\", () => {\n"
      + "  // @spec specs/module.md\n"
      + "  describe(\"inner\", () => { test(\"works\", () => {}); });\n"
      + "});\n"
  )).toContainEqual(expect.objectContaining({
    nLine: 3, sPathOwner: "specs/module.md", sPlace: "block",
    aCall: expect.objectContaining({ sKind: "describe" })
  }));

  expect( faParsedOwners(
    "test/owner.test.rs",
    "fn prior() {}\n// @spec specs/rust.md\n#[test]\nfn works() {}\n"
  )).toContainEqual(expect.objectContaining({
    nLine: 2, sPathOwner: "specs/rust.md", sPlace: "block",
    aCall: expect.objectContaining({ sKind: "test" })
  }));

  expect( faParsedOwners(
    "test/owner.test.js",
    "'use strict';\n// @spec specs/misplaced.md\nconst between = true;\n"
  )).toContainEqual(expect.objectContaining({
    sPathOwner: "specs/misplaced.md", sPlace: "misplaced", aCall: null
  }));

  expect( faParsedOwners(
    "test/owner.test.js", "// @spec docs/not-markdown\n'use strict';\n"
  )).toContainEqual(expect.objectContaining({
    sPathOwner: null, sPlace: "file"
  }));
});
