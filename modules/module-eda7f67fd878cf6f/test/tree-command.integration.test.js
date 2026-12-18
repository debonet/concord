"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzTree } = require( "../scripts/tree.js" );

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-e4hinp
// @proves s-wlm9lb
// @proves s-74c6d4
/* {#it-9ochbo} */ test( "writes the browser to the default or requested project-relative path", () => {
  const sRoot = fs.mkdtempSync( path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/tree-command-" ));
  const aModel = {
    vaMarker: [], vaSpecParsed: [], vaTestParsed: [], vaCode: [],
    aRootRefs: {}, aLines: {}
  };
  const aDeps = {
    faTreeModel: () => ({ sProblem: null, aModel }),
    faReadModuleNames: () => ({ sProblem: null, aNames: {} }),
    faReadModuleReport: () => ({ sProblem: null, aReport: null })
  };
  try{
    let sOut = "";
    let sErr = "";
    expect( fzTree(
      [], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
    )).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( sOut ).toBe( "tmp/concord-tree.html\n" );
    expect( fs.readFileSync(
      path.join( sRoot, "tmp/concord-tree.html" ), "utf8"
    )).toContain( "Concord graph browser" );

    sOut = "";
    const sRequested = "reports/nested/tree.html";
    expect( fzTree(
      [ "--output", sRequested ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
    )).toBe( 0 );
    expect( sOut ).toBe( sRequested + "\n" );
    expect( fs.statSync( path.join( sRoot, sRequested )).isFile()).toBe( true );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
