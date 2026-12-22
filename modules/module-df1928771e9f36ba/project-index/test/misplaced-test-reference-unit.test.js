"use strict";

const { faTestSourceParser } = require( "../scripts/test-source-parser.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);

const { faSourceForText, fvaRefMisplacedForComment } = faTestSourceParser({
  ftMaskForPath: ( sText ) => [
    sText.replace( /[^\n]/g, " " ),
    new Set(Array.from( sText.matchAll( /\/\//g ), ( aMatch ) => aMatch.index ))
  ],
  fvnLineStart,
  fnLineAt,
  faLanguageForPath: () => ({
    faHeader: () => ({ nLineCode: 0, nLineDoc: 0 }),
    freCallWrapper: () => null
  }),
  vtKindMisplacedInTest: [
    [ "tested-by", /^\s*@tested-by/, /@tested-by\s+(\S+)/ ],
    [
      "checks", /^\s*@checks/,
      /@checks\s+([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?/
    ]
  ],
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
});

// @proves s-sy7274
/* {#ut-14lmdf} */ test( "reports misplaced tested-by and checks directives with their parsed targets", () => {
  const fsMisplaced = ( sText ) => {
    const aSource = faSourceForText( sText, "test/fixture.test.js" );
    const vnComment = Array.from( aSource.asnComment );
    return vnComment.flatMap(( nComment ) => (
      fvaRefMisplacedForComment( aSource, nComment )
    ));
  };

  expect( fsMisplaced( "// @tested-by test/other.test.js\n" )).toEqual([{
    sPath: "test/fixture.test.js",
    nLine: 1,
    sKind: "tested-by",
    sTarget: "test/other.test.js",
    sStamp: "",
    bWell: false,
    sText: "// @tested-by test/other.test.js",
    sReason: "misplaced",
    sId: null,
    bTest: true,
    sNameCall: null
  }]);

  expect( fsMisplaced( "// @checks i-abc123@1234567\n" )).toEqual([{
    sPath: "test/fixture.test.js",
    nLine: 1,
    sKind: "checks",
    sTarget: "i-abc123",
    sStamp: "1234567",
    bWell: false,
    sText: "// @checks i-abc123@1234567",
    sReason: "misplaced",
    sId: null,
    bTest: true,
    sNameCall: null
  }]);

  expect( fsMisplaced( "// ordinary test comment\n" )).toEqual([]);
});
