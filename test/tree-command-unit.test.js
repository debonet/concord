"use strict";

const path = require( "path" );
const { fzTree } = require( "../scripts/tree.js" );

// @proves s-e4hinp
// @proves s-48tk0i
/* {#ut-mx0jv1} */ test( "fzTree writes a self-contained page and handles help without loading the project", () => {
  const sRoot = path.join( __dirname, "..", "tmp", "tree-output-unit-root" );
  const vaWrite = [];
  const aFs = {
    mkdirSync( sPath, aOptions ){
      vaWrite.push({ kind: "mkdir", path: sPath, options: aOptions });
    },
    writeFileSync( sPath, sText, sEncoding ){
      vaWrite.push({ kind: "write", path: sPath, text: sText, encoding: sEncoding });
    }
  };
  const aModel = {
    vaMarker: [], vaSpecParsed: [], vaTestParsed: [], vaCode: [],
    aRootRefs: {}, aLines: {}
  };
  const aDeps = {
    fs: aFs,
    faTreeModel: () => ({ sProblem: null, aModel }),
    faReadModuleNames: () => ({ sProblem: "not configured for this fixture", aNames: {} })
  };
  const fRun = ( vsArg ) => {
    let sOut = "";
    let sErr = "";
    const nExit = fzTree(
      vsArg, sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
    );
    return { nExit, sOut, sErr };
  };

  expect( fRun([])).toEqual({
    nExit: 0, sOut: "tmp/concord-tree.html\n", sErr: ""
  });
  const aDefaultWrite = vaWrite.find(( aWrite ) => aWrite.kind === "write" );
  expect( aDefaultWrite.path ).toBe( path.join( sRoot, "tmp", "concord-tree.html" ));
  expect( aDefaultWrite.encoding ).toBe( "utf8" );
  expect( aDefaultWrite.text ).toContain( "<!doctype html>" );
  expect( aDefaultWrite.text ).toContain( 'id="graph-data"' );
  expect( aDefaultWrite.text ).toContain( "const aGraph = JSON.parse" );
  expect( aDefaultWrite.text ).not.toMatch( /<script\s+src=|<link\b[^>]*\bhref=/i );

  vaWrite.splice( 0 );
  expect( fRun([ "--output", "reports/nested/tree.html" ])).toEqual({
    nExit: 0, sOut: "reports/nested/tree.html\n", sErr: ""
  });
  expect( vaWrite.find(( aWrite ) => aWrite.kind === "write" ).path )
    .toBe( path.join( sRoot, "reports", "nested", "tree.html" ));

  vaWrite.splice( 0 );
  aDeps.faTreeModel = () => { throw new Error( "help loaded the project" ); };
  expect( fRun([ "--help" ])).toMatchObject({
    nExit: 0, sOut: expect.stringMatching( /usage: concord tree/ ), sErr: ""
  });
  expect( vaWrite ).toEqual([]);
});
