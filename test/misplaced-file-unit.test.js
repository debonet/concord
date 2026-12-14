"use strict";

const { faCreateMisplacedReferenceAnalysis } = require(
  "../scripts/misplaced-reference-analysis.js"
);
const { aFormLink, aFormGuard } = require(
  "../scripts/test-directive-syntax.js"
);
const {
  aFormImplements, aFormTestedBy, aFormChecks
} = require( "../scripts/implementation-directive-syntax.js" );

const fvaMisplacedForFile = faCreateMisplacedReferenceAnalysis({
  faLanguageForPath: () => ({
    ftComments: ({ sText }) => {
      const vnComment = [];
      const reComment = /\/\//g;
      let aMatch;
      while(( aMatch = reComment.exec( sText )) !== null ){
        vnComment.push( aMatch.index );
      }
      return [ vnComment, [] ];
    }
  }),
  aFormLink, aFormGuard, aFormImplements, aFormTestedBy, aFormChecks
}).fvaMisplacedForFile;

// @proves s-dkjdl0
// @proves s-8p1r6c
/* {#ut-3r0lrr} */ test( "finds misplaced inline references after the file header", () => {
  const aFile = {
    sPath: "src/example.js",
    sText: [
      "// @implements s-abc123@1234567",
      "const value = 1; // @tested-by #ut-def456",
      "// @checks i-ghi789@abcdef0",
      ""
    ].join( "\n" )
  };

  expect( fvaMisplacedForFile( aFile, 1 )).toMatchObject([
    {
      sPath: "src/example.js",
      nLine: 2,
      sKind: "tested-by",
      sTarget: "#ut-def456",
      bWell: false,
      bMisplaced: true
    }
  ]);
});

// @proves s-dkjdl0
/* {#ut-rq6m2j} */ test( "reads malformed implementation directives from source comments", () => {
  const aFile = {
    sPath: "src/example.js",
    sText: "const value = 1; // @implements malformed\n"
  };

  expect( fvaMisplacedForFile( aFile, 0 )).toMatchObject([
    {
      sPath: "src/example.js",
      nLine: 1,
      sKind: "implements",
      sTarget: "",
      bMisplaced: true,
      sText: "const value = 1; // @implements malformed"
    }
  ]);
});
