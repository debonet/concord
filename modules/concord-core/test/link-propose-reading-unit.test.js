"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ProjectReading } = require( "../scripts/link-propose-reading.js" );
const { fsDirTree } = require( "../../../test/link-propose-fixture.js" );

// @proves s-a97mv3
/* {#ut-rtuk4i} */ test( "ProjectReading configures region-aware reference parsing and resolution", () => {
  const aasFile = {
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n",
    "src/sum.js": [
      "const before = true;", "",
      "// @implements s-aaaaa1",
      "// @tested-by #ut-sum001",
      "module.exports = ( a, b ) => a + b;", ""
    ].join( "\n" ),
    "test/sum.test.js": [
      "// @proves s-aaaaa1",
      '/* {#ut-sum001} */ test( "adds", () => {',
      "  expect( 1 + 2 ).toBe( 3 );", "});", ""
    ].join( "\n" )
  };
  const sDir = fsDirTree( aasFile );
  try{
    const reading = new ProjectReading( sDir );
    expect( reading.sProblem ).toBeNull();
    const aCode = reading.aModel.vaCode.find(( aFile ) => (
      aFile.sPath === "src/sum.js"
    ));
    const vaReference = reading.fvaCodeReferenceForFile( aCode );
    expect( vaReference.map(( aRef ) => [
      aRef.sKind, aRef.sTarget, aRef.nSourceStartLine, aRef.nSourceEndLine
    ])).toEqual([
      [ "implements", "s-aaaaa1", 5, 6 ],
      [ "tested-by", "#ut-sum001", 5, 6 ]
    ]);
    const aResolvedModel = reading.fvaCodeReferenceResolved( reading.aModel );
    expect( aResolvedModel.some(( aRef ) => (
      aRef.sKind === "tested-by" && aRef.sReason === null
        && aRef.sTarget === "#ut-sum001"
    ))).toBe( true );

    fs.writeFileSync( path.join( sDir, "concord.json" ), "{ invalid JSON" );
    const aInvalidReading = new ProjectReading( sDir );
    expect( aInvalidReading.sProblem ).toEqual( expect.any( String ));
  } finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});
