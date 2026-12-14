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

const { faRefMisplacedAt } = faCreateMisplacedReferenceAnalysis({
  faLanguageForPath: () => null,
  aFormLink, aFormGuard, aFormImplements, aFormTestedBy, aFormChecks
});

// @proves s-dkjdl0
// @proves s-5n8rw2
// @proves s-4q8n2d
/* {#ut-cv46k9} */ test( "reads misplaced implementation directives even when malformed", () => {
  const fRead = ( sAfter, nLine = 0 ) => {
    const sLine = "const value = 1; // " + sAfter;
    const nComment = sLine.indexOf( "//" );
    const vsLine = nLine === 0 ? [ sLine ] : [ "", sLine ];
    return faRefMisplacedAt(
      { sPath: "src/a.js" }, vsLine, nLine, sAfter, nComment
    );
  };

  expect( fRead( "@checks i-abc123@abcdef1" )).toEqual([
    expect.objectContaining({
    sKind: "checks", sTarget: "i-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
    })
  ]);
  expect( fRead( "@checks malformed" )).toEqual([
    expect.objectContaining({
    sKind: "checks", sTarget: "", sStamp: "", bWell: false,
    bMisplaced: true
    })
  ]);
  expect( fRead( "@implements s-abc123@abcdef1" )).toEqual([
    expect.objectContaining({
    sKind: "implements", sTarget: "s-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
    })
  ]);
  expect( fRead( "@tested-by #ut-abc123" )).toEqual([
    expect.objectContaining({
    sKind: "tested-by", sTarget: "#ut-abc123", bWell: false,
    bMisplaced: true
    })
  ]);
  expect( fRead( "@proves s-abc123@abcdef1" )).toEqual([
    expect.objectContaining({
    sKind: "proves", sTarget: "s-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
    })
  ]);
  expect( fRead( "@guards s-abc123@abcdef1" )).toEqual([
    expect.objectContaining({
    sKind: "guards", sTarget: "s-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
    })
  ]);

  expect( fRead( "@implements s-abc123@abcdef1", 1 )).toEqual([
    {
      sPath: "src/a.js", nLine: 2, sKind: "implements",
      sTarget: "s-abc123", sStamp: "abcdef1", bWell: false,
      bMisplaced: true,
      sText: "const value = 1; // @implements s-abc123@abcdef1"
    }
  ]);
});

// @proves s-dkjdl0
/* {#ut-swd37m} */ test( "recognizes each supported relationship kind from malformed directives", () => {
  const fReadKind = ( sAfter ) => {
    const sLine = "const value = 1; // " + sAfter;
    const nComment = sLine.indexOf( "//" );
    return faRefMisplacedAt(
      { sPath: "src/a.js" }, [ sLine ], 0, sAfter, nComment
    ).map(( aRef ) => aRef.sKind );
  };
  expect([
    fReadKind( "@proves s-abc123@abcdef1" ),
    fReadKind( "@guards s-abc123@abcdef1" ),
    fReadKind( "@implements s-abc123@abcdef1" ),
    fReadKind( "@tested-by #ut-abc123" ),
    fReadKind( "@checks i-abc123@abcdef1" )
  ]).toEqual([
    [ "proves" ], [ "guards" ], [ "implements" ], [ "tested-by" ], [ "checks" ]
  ]);
});

// @proves s-y8m2wd
/* {#ut-w9pclm} */ test( "returns the misplaced-reference analysis interface", () => {
  const aAnalysis = faCreateMisplacedReferenceAnalysis({
    faLanguageForPath: () => null,
    aFormLink, aFormGuard, aFormImplements, aFormTestedBy, aFormChecks
  });

  expect( Object.keys( aAnalysis )).toEqual([
    "faRefMisplacedAt", "fvaMisplacedForFile"
  ]);
  expect( aAnalysis.faRefMisplacedAt ).toEqual(expect.any( Function ));
  expect( aAnalysis.fvaMisplacedForFile ).toEqual(expect.any( Function ));
});
