"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel, fsOwnToolPath } = require( "../scripts/spec-map-index.js" );
const { fzMain } = require( "../scripts/query.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-n9ifqc
// @proves s-abvpic
// @proves s-jrmhcf
/* {#ut-3eb84t} */ test( "main context reads the supplied project's spec tree", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-main-project-root-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, { name: "Project Root" });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "specs", "project.md" ),
      "# Project\n\n## Rules\n\n* {#s-proj01} A project rule.\n"
    );

    const aContext = faContextModel( sDirRoot );

    expect( aContext.sProblem ).toBe( null );
    expect( aContext.reader.aConfig.sName ).toBe( "Project Root" );
    expect(
      aContext.aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath )
    ).toContain( "specs/project.md" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-jrmhcf
/* {#ut-lwcf6b} */ test( "main query uses the project root supplied by its caller", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-main-dispatch-root-unit-" )
  );
  try{
    fWriteConcord( sDirRoot );
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "specs", "project.md" ),
      "# Project\n\n## Rules\n\n* {#s-proj01} A project rule.\n"
    );
    let sOut = "";
    let sErr = "";

    const cExit = fzMain(
      [ "--hash", "s-proj01" ], sDirRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );

    expect({ cExit, sOut, sErr }).toEqual({
      cExit: 0, sOut: expect.stringMatching( /^[a-f0-9]{7}\n$/ ), sErr: ""
    });
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-7qhptx
/* {#ut-72i9qk} */ test( "missing concord.json exits before the project operation", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-main-missing-config-unit-" )
  );
  let sOut = "";
  let sErr = "";
  try{
    const cExit = fzMain(
      [ "--hash", "s-missing" ], sDirRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );

    expect({ cExit, sOut, sErr }).toEqual({
      cExit: 2, sOut: "", sErr: expect.stringMatching( /concord\.json/ )
    });
    expect( fs.readdirSync( sDirRoot )).toEqual([]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-q7m4bx
/* {#ut-95i2un} */ test( "worklist resources resolve beside the map model module", () => {
  const sPathTool = require.resolve( "../scripts/spec-map-index.js" );
  const sPathTemplate = fsOwnToolPath( "worklist-page.html" );

  expect( sPathTemplate ).toBe(
    path.join( path.dirname( sPathTool ), "worklist-page.html" )
  );
  expect( fs.existsSync( sPathTemplate )).toBe( true );
});
