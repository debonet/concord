"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

const sDirTemp = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-force-integration-" + process.pid
);
const sDirRoles = path.join( sDirTemp, "roles" );
const sDirTarget = path.join( sDirTemp, "agents" );
const sFileRecord = ".concord-agents-sync.json";
const fWriteRoles = () => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ), "---\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha"\n'
  );
};
const fRun = ( vsArg ) => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--dir", "agents" ].concat( vsArg ),
    sDirTemp,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirTemp, CODEX_HOME: path.join( sDirTemp, ".codex" ) }
  );
  return { cExit, sStdout, sStderr };
};

// @proves s-s3gn1s
// @proves s-lx979r
/* {#it-qlkyve} */ test.each([ "hand-edited agent", "invalid record" ])(
  "--force proceeds despite an %s",
  ( sCase ) => {
    fs.rmSync( sDirTemp, { recursive: true, force: true });
    fs.mkdirSync( sDirTarget, { recursive: true });
    fWriteRoles();
    expect( fRun([]).cExit ).toBe( 0 );

    if( sCase === "hand-edited agent" ){
      fs.writeFileSync( path.join( sDirTarget, "alpha.md" ), "edited\n" );
    }
    else{
      fs.writeFileSync( path.join( sDirTarget, sFileRecord ), "not JSON\n" );
    }

    const aRun = fRun([ "--force" ]);

    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStderr ).toBe( "" );
    if( sCase === "hand-edited agent" ){
      expect( fs.readFileSync( path.join( sDirTarget, "alpha.md" ), "utf8" ))
        .toBe( "---\n---\n# Alpha\n" );
    }
    const aRecord = JSON.parse( fs.readFileSync(
      path.join( sDirTarget, sFileRecord ), "utf8"
    ));
    expect( Object.keys( aRecord ).sort()).toEqual([ "alpha.md", "alpha.toml" ]);
    Object.values( aRecord ).forEach(( sHash ) => {
      expect( sHash ).toMatch( /^[0-9a-f]{64}$/ );
    });
  }
);

afterAll(() => fs.rmSync( sDirTemp, { recursive: true, force: true }));
