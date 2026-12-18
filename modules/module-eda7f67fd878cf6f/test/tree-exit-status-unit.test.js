"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faTreeRequest, fzWriteTreePage } = require( "../scripts/tree.js" );

const fModel = () => ({
  vaMarker: [], vaSpecParsed: [], vaTestParsed: [], vaCode: [],
  aRootRefs: {}, aLines: {}
});

// @proves s-74c6d4
/* {#ut-b2ky1h} */ test( "tree request passes the shared indexed project model to its renderer", () => {
  const aModel = { vaSpecParsed: [], vaCode: [], vaTestParsed: [] };
  const faTreeModel = jest.fn(() => ({ sProblem: null, aModel }));
  const aRequest = faTreeRequest(
    [], ".", () => {}, () => {}, { faTreeModel }
  );
  expect( aRequest.aProject.aModel ).toBe( aModel );
  expect( faTreeModel ).toHaveBeenCalledWith( "." );
});

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @spec specs/concord-tree-modules.md
// @proves s-e4hinp
// @proves s-nkhd6o
/* {#ut-2cf7ze} */ test( "tree request validation rejects invalid arguments and project maps", () => {
  const fRun = ( vsArg, faTreeModel ) => {
    let sErr = "";
    const aResult = faTreeRequest(
      vsArg, ".", () => {}, ( s ) => { sErr += s; }, { faTreeModel }
    );
    return { aResult, sErr };
  };
  expect( fRun([ "--invalid" ], () => null ).aResult.nExit ).toBe( 2 );
  expect( fRun([], () => ({ sProblem: "missing concord.json" })).sErr )
    .toMatch( /missing concord\.json/ );
  expect( fRun([], () => { throw new Error( "broken map" ); }).sErr )
    .toMatch( /broken map/ );
  let sOut = "";
  expect( faTreeRequest([ "--help" ], ".", ( s ) => { sOut += s; }, () => {}, {} ) )
    .toEqual({ nExit: 0 });
  expect( sOut ).toMatch( /usage: concord tree/ );
});

// @spec specs/concord-tree-modules.md
// @proves s-agwj07
/* {#ut-l86qx9} */ test( "tree shows no modules without an accepted map", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/tree-no-inference-" )
  );
  const aRequest = { nExit: null, aArgs: { sOutput: "tree.html" },
    aProject: { sProblem: null, aModel: fModel() }, aFs: fs };
  try{
    const nExit = fzWriteTreePage( aRequest, sRoot, () => {},
      ( sText ) => { throw new Error( sText ); }, {
        faReadModuleMap: () => ({ sProblem: null, bStale: false, aMap: null })
      });
    expect( nExit ).toBe( 0 );
    const sPage = fs.readFileSync( path.join( sRoot, "tree.html" ), "utf8" );
    expect( sPage ).toMatch( /concord propose-modules --prompt/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-bsz0yt
// @proves s-wlm9lb
/* {#ut-j8mrl4} */ test( "tree writes the page below a missing nested directory and reports its path", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/tree-write-page-" )
  );
  const aRequest = { nExit: null, aArgs: { sOutput: "nested/tree.html" },
    aProject: { sProblem: null, aModel: fModel() }, aFs: fs };
  let sOut = "";
  try{
    expect( fzWriteTreePage( aRequest, sRoot,
      ( sText ) => { sOut += sText; }, () => {}, {
        faReadModuleMap: () => ({ sProblem: null, bStale: false, aMap: null })
      }) ).toBe( 0 );
    expect( sOut ).toBe( "nested/tree.html\n" );
    expect( fs.readFileSync( path.join( sRoot, "nested/tree.html" ), "utf8" ) )
      .toMatch( /Concord graph browser/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-ss3jyn
/* {#ut-odbwvt} */ test( "tree reports an output write failure with exit code one", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/tree-write-failure-" )
  );
  const aRequest = { nExit: null, aArgs: { sOutput: "tree.html" },
    aProject: { sProblem: null, aModel: fModel() },
    aFs: { mkdirSync: () => {}, writeFileSync: () => {
      throw new Error( "disk full" );
    }} };
  let sErr = "";
  try{
    expect( fzWriteTreePage( aRequest, sRoot, () => {},
      ( sText ) => { sErr += sText; }, {
        faReadModuleMap: () => ({ sProblem: null, bStale: false, aMap: null })
      }) ).toBe( 1 );
    expect( sErr ).toMatch( /unable to write HTML page: disk full/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @spec specs/concord-tree-modules.md
// @proves s-agwj07
// @proves s-ds32tf
/* {#ut-ef2681} */ test( "tree refuses to overwrite a page when the accepted module map is stale", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/tree-stale-module-map-" )
  );
  const sPath = path.join( sRoot, "tree.html" );
  fs.writeFileSync( sPath, "previous page\n" );
  const aRequest = { nExit: null, aArgs: { sOutput: "tree.html" },
    aProject: { sProblem: null, aModel: fModel() }, aFs: fs };
  let sError = "";
  try{
    const nExit = fzWriteTreePage( aRequest, sRoot, () => {},
      ( sText ) => { sError += sText; }, {
        faReadModuleMap: () => ({ sProblem: null, bStale: true, aMap: null })
      });
    expect( nExit ).toBe( 2 );
    expect( sError ).toMatch( /module-map\.json is stale/ );
    expect( fs.readFileSync( sPath, "utf8" )).toBe( "previous page\n" );

    sError = "";
    const nInvalid = fzWriteTreePage( aRequest, sRoot, () => {},
      ( sText ) => { sError += sText; }, {
        faReadModuleMap: () => ({ sProblem: "invalid module map", bStale: false, aMap: null })
      });
    expect( nInvalid ).toBe( 2 );
    expect( sError ).toMatch( /invalid module map/ );
    expect( fs.readFileSync( sPath, "utf8" )).toBe( "previous page\n" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
