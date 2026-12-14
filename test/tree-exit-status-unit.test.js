"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faTreeRequest, fzWriteTreePage } = require( "../scripts/tree.js" );
const { faModuleReport } = require( "../scripts/modularization.js" );

// @spec specs/concord-tree.md
// @spec specs/concord-tree-modules.md
// @spec specs/modularization-report.md
// @proves s-e4hinp
// @proves s-nkhd6o
/* {#ut-2cf7ze} */ test( "tree request validation returns exit 2 for invalid arguments and project maps", () => {
  const fRun = ( vsArg, faTreeModel ) => {
    let sErr = "";
    const aResult = faTreeRequest(
      vsArg, ".", () => {}, ( s ) => { sErr += s; }, { faTreeModel }
    );
    return { aResult, sErr };
  };

  expect( fRun([ "--invalid" ], () => null )).toMatchObject({
    aResult: { nExit: 2 },
    sErr: expect.stringMatching( /usage: concord tree/ )
  });
  expect( fRun([], () => ({ sProblem: "missing concord.json" }))).toMatchObject({
    aResult: { nExit: 2 },
    sErr: expect.stringMatching( /missing concord\.json/ )
  });
  expect( fRun([], () => { throw new Error( "broken map" ); })).toMatchObject({
    aResult: { nExit: 2 },
    sErr: expect.stringMatching( /broken map/ )
  });
  let sOut = "";
  expect( faTreeRequest(
    [ "--help" ], ".", ( s ) => { sOut += s; }, () => {}, {}
  )).toEqual({ nExit: 0 });
  expect( sOut ).toMatch( /usage: concord tree/ );
});

// @spec specs/concord-tree-modules.md
// @proves s-a3a9d6
/* {#ut-l86qx9} */ test( "tree refuses to write while a current module lacks a saved name", () => {
  const aWrites = [];
  const aRequest = {
    nExit: null,
    aArgs: { sOutput: "nested/tree.html" },
    aProject: { sProblem: null, aModel: {} },
    aFs: {
      mkdirSync: ( ...aArg ) => aWrites.push([ "mkdir", ...aArg ]),
      writeFileSync: ( ...aArg ) => aWrites.push([ "write", ...aArg ])
    }
  };
  let sError = "";
  const nExit = fzWriteTreePage(
    aRequest, ".", () => {}, ( sText ) => { sError += sText; }, {
      faReadModuleNames: () => ({ sProblem: null, aNames: {} }),
      faModules: () => ({ modules: [{
        id: "module-448fef653c435d8e", name: null
      }] })
    }
  );

  expect( nExit ).toBe( 2 );
  expect( sError ).toContain( "module-448fef653c435d8e" );
  expect( sError ).toContain( "concord modularize --name module-448fef653c435d8e" );
  expect( aWrites ).toEqual([]);
});

// @proves s-wlm9lb
// @proves s-ss3jyn
// @proves s-bsz0yt
// @proves s-f3680t
// @proves s-kgnw53
// @proves s-pan26u
/* {#ut-ef2681} */ test( "tree page writing handles output and module report outcomes", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "..", "tmp", "tree-exit-status-" )
  );
  const aRequest = {
    nExit: null,
    aArgs: { sOutput: "nested/tree.html" },
    aProject: {
      sProblem: null,
      aModel: {
        vaMarker: [], vaSpecParsed: [], vaTestParsed: [], vaCode: [],
        aRootRefs: {}, aLines: {}
      }
    },
    aFs: fs
  };
  const aDeps = {
    faReadModuleNames: () => ({ sProblem: null, aNames: {} })
  };
  let sOut = "";
  let sErr = "";
  const sPath = path.join( sRoot, "nested", "tree.html" );
  try{
    expect( fzWriteTreePage(
      aRequest, sRoot, ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }, aDeps
    )).toBe( 0 );
    expect( sOut ).toBe( "nested/tree.html\n" );
    expect( sOut ).not.toContain( "<!doctype html>" );
    expect( sErr ).toBe( "" );
    expect( fs.readFileSync( sPath, "utf8" )).toContain( "<!doctype html>" );

    fs.writeFileSync( sPath, "old page\n" );
    sOut = "";
    expect( fzWriteTreePage(
      aRequest, sRoot, ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }, aDeps
    )).toBe( 0 );
    expect( fs.readFileSync( sPath, "utf8" )).toContain( "<!doctype html>" );
    expect( fs.readFileSync( sPath, "utf8" )).not.toContain( "old page" );

    const fPage = () => fs.readFileSync( sPath, "utf8" );
    const sReportPath = path.join(
      sRoot, ".concord", "modularization-report.json"
    );
    const fWriteReport = ( aReport ) => {
      fs.mkdirSync( path.dirname( sReportPath ), { recursive: true });
      fs.writeFileSync( sReportPath, JSON.stringify( aReport ));
    };
    const aCurrentReport = faModuleReport( aRequest.aProject.aModel, [], {} );

    aDeps.faReadModuleNames = () => ({
      sProblem: ".concord/module-names.json: invalid module names file",
      aNames: {}
    });
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /Module names could not be read/ );
    expect( fPage()).toMatch( /invalid module names file/ );
    expect( fPage()).not.toMatch( /id="tab-suggested"/ );

    aDeps.faReadModuleNames = () => ({ sProblem: null, aNames: {} });
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /Run concord modularize to create a Suggested changes report/ );
    expect( fPage()).not.toMatch( /id="tab-suggested"/ );

    fWriteReport({ ...aCurrentReport, schema_version: 99 });
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /Suggested changes report is invalid/ );
    expect( fPage()).not.toMatch( /id="tab-suggested"/ );

    fWriteReport({ ...aCurrentReport, modules: null });
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /Suggested changes report is invalid/ );
    expect( fPage()).not.toMatch( /id="tab-suggested"/ );

    fWriteReport({ ...aCurrentReport, graph_fingerprint: "stale" });
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /report is out of date/ );
    expect( fPage()).not.toMatch( /id="tab-suggested"/ );

    fWriteReport( aCurrentReport );
    expect( fzWriteTreePage(
      aRequest, sRoot, () => {}, () => {}, aDeps
    )).toBe( 0 );
    expect( fPage()).toMatch( /id="tab-suggested"/ );
    expect( fPage()).not.toMatch( /report is out of date/ );

    aRequest.aFs = {
      mkdirSync: () => {},
      writeFileSync: () => { throw new Error( "disk full" ); }
    };
    sOut = "";
    sErr = "";
    expect( fzWriteTreePage(
      aRequest, sRoot, ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }, aDeps
    )).toBe( 1 );
    expect( sErr ).toMatch( /unable to write HTML page: disk full/ );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
