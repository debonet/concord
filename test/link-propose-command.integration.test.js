"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../modules/module-df1928771e9f36ba/scripts/link-propose.js" );
const {
  fsDirTree, fsHashOf, fsText
} = require( "./link-propose-fixture.js" );

// @proves s-a97mv3
// @proves s-q6rk4n
/* {#it-y5n4kd} */ test( "link-propose applies an implementation link through its composed resolver", () => {
  const aasFile = {
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n",
    "src/sum.js": "module.exports = ( a, b ) => a + b;\n",
    "test/sum.test.js": [
      "// @proves s-aaaaa1",
      '/* {#ut-sum001} */ test( "adds", () => {',
      "  expect( 1 + 2 ).toBe( 3 );", "});", ""
    ].join( "\n" )
  };
  const sDir = fsDirTree( aasFile );
  try{
    const sHash = fsHashOf( aasFile, "s-aaaaa1" );
    fs.writeFileSync(
      path.join( sDir, "confirm.txt" ),
      "y s-aaaaa1 hash=" + sHash + " src/sum.js\n"
    );
    const aOut = { sOut: "", sErr: "" };
    const z = fzMain(
      [ "--apply", "confirm.txt" ], sDir,
      ( s ) => { aOut.sOut += s;}, ( s ) => { aOut.sErr += s;}
    );

    expect([ z, aOut.sErr ]).toEqual([ 0, "" ]);
    expect( fsText( sDir, "src/sum.js" )).toBe(
      "// @implements s-aaaaa1\n"
        + "module.exports = ( a, b ) => a + b;\n"
    );
    expect( aOut.sOut ).toContain( "Applied: 1 added" );
  } finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});
