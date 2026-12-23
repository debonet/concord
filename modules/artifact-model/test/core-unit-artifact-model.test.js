"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const {
  sPathConcord: sPathScript, fzCleanCache,
  fWriteConcord, fsWithoutConcordTiming
} = require( "../../../test/concord-fixture.js" );
const { faModel } = require( "../../project-index/scripts/relationship-index.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-core-unit-" + process.pid
);

const fWriteFixture = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const faRun = ( vsArg, sDirCwd, aOptions = {}) => {
  const sCwd = sDirCwd || sDirFixture;
  fzCleanCache( sCwd );
  const vsCommandArg = vsArg;
  const sIntegrityPath = path.join(
    sCwd, ".concord", "specification-hashes.json"
  );
  if( !aOptions.bSkipIntegrityBootstrap
    && vsCommandArg[ 0 ] !== "remap" && !fs.existsSync( sIntegrityPath )){
    const vaSource = [];
    const fSnapshot = ( sDir ) => {
      fs.readdirSync( sDir, { withFileTypes: true }).forEach(( aEntry ) => {
        const sPath = path.join( sDir, aEntry.name );
        if( aEntry.isDirectory() ){
          if( aEntry.name !== ".concord" ){ fSnapshot( sPath ); }
          return;
        }
        const sRel = path.relative( sCwd, sPath );
        if( sRel !== path.join( ".concord", "specification-hashes.json" )){
          vaSource.push([ sRel, fs.readFileSync( sPath ) ]);
        }
      });
    };
    fSnapshot( sCwd );
    spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    vaSource.forEach(([ sRel, sContents ]) => {
      const sPath = path.join( sCwd, sRel );
      fs.mkdirSync( path.dirname( sPath ), { recursive: true });
      fs.writeFileSync( sPath, sContents );
    });
    fzCleanCache( sCwd );
  }
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( vsCommandArg ),
    { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sOut: aResult.stdout + fsWithoutConcordTiming( aResult.stderr ),
    sStdout: aResult.stdout
  };
};

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const fsSpecStmt = ( sTitle, vsBody, bComplete ) => [
  "# " + sTitle,
  ""
].concat(
  bComplete ? [ "Statement ids: complete", "" ] : [],
  [ "## API", "" ],
  vsBody,
  [ "" ]
).join( "\n" );

const fsLink = ( sId ) => "// @proves " + sId;

const fsSpecOwner = ( sTitle, vsId ) => [
  "# " + sTitle,
  "",
  "## Required cases",
  ""
].concat(
  vsId.map(( sId ) => "* `" + sId + "` — the case holds." ),
  [ "" ]
).join( "\n" );

const sPathSpecA = path.join( "specs", "a.md" );
const sPathTestOne = path.join( "test", "one.test.js" );

const fsTestLinking = ( sPathOwner, vtLink ) => [ "// @spec " + sPathOwner ]
  .concat( vtLink.flatMap(( t, n ) => [
    fsLink( t[ 0 ], fsHash( t[ 1 ])),
    "test( \"linked " + n + "\", () => {} );"
  ]), [ "" ])
  .join( "\n" );

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  const asBody = { ...asBodyForPath };
  const asStatement = new Map();
  Object.entries( asBody ).filter(([ sPath, sText ]) => (
    sPath.startsWith( "specs/" ) && /Statement ids: complete/.test( sText )
  )).forEach(([ sPath, sText ]) => {
    sText.split( "\n" ).forEach(( sLine ) => {
      const vsMarker = sLine.match(
        /^\s*\*\s+\{#(s-[a-z0-9]{6})(?: [^}]*)?\}\s*(.*)$/
      );
      if( vsMarker !== null ){
        asStatement.set( vsMarker[ 1 ], fsHash( vsMarker[ 2 ].trim()));
      }
    });
  });
  const amTestsForStatement = new Map();
  Object.entries( asBody ).filter(([ sPath ]) => (
    /(?:^|\/)test\/.*\.test\.[cm]?js$/.test( sPath )
  )).forEach(([ sPath, sText ]) => {
    Array.from( sText.matchAll(
      /^\s*\/\/ @proves (s-[a-z0-9]{6})\s*$/gm
    ))
      .filter(( vsLink ) => asStatement.has( vsLink[ 1 ]))
      .forEach(( vsLink ) => {
        const vsPath = amTestsForStatement.get( vsLink[ 1 ]) || [];
        amTestsForStatement.set( vsLink[ 1 ], vsPath.concat( sPath ));
      });
  });
  if( amTestsForStatement.size > 0 ){
    const vsCode = Array.from( amTestsForStatement.keys()).map(( sId ) => (
      "// @implements " + sId
    ));
    const vsTests = Array.from( new Set(
      Array.from( amTestsForStatement.values()).flat()
    )).map(( sPath ) => "// @tested-by " + sPath );
    asBody[ "src/concord-fixture.js" ] = vsCode.concat( vsTests )
      .concat([ "const fixture = true;", "" ]).join( "\n" );
  }
  Object.entries( asBody ).forEach(( [ sPathRel, sBody ] ) => (
    fWriteFixture( sPathRel, sBody )
  ));
};

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null; }
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.trim());
};

const sTitleUnresolved = "owner lines that do not resolve";

const sTextForm = "The form rule holds.";
const sPathSpecForm = path.join( "specs", "forms.md" );
const fsLinkForm = () => fsLink( "s-frm001", fsHash( sTextForm ));

const fWriteForm = ( asBodyForPath ) => fWriteTree({
  [ sPathSpecForm ]: fsSpecStmt( "Forms", [
    "* {#s-frm001 probe} " + sTextForm
  ]),
  ...asBodyForPath
});

const fvsNameLinkedForm = () => faRun([ "query", "--sid", "s-frm001" ]).sStdout
  .trim().split( "\n" ).slice( 1 )
  .map(( sLine ) => sLine.split( "  " ));

// @proves s-q0n9ut
/* {#ut-9rlv7h} */ test(
  "supersession metadata does not change the motive text hash", () => {
  const aPlain = faModel({
    vaSpec: [{ sPath: "intent/plain.md", sText: "> {#m-aaaaaa} Blue\n" }],
    vaTest: []
  });
  const aSuperseded = faModel({
    vaSpec: [{ sPath: "intent/superseded.md",
      sText: "> {#m-aaaaaa superseded-by=m-bbbbbb} Blue\n"
        + "> {#m-bbbbbb} Red\n" }],
    vaTest: []
  });
  expect( aSuperseded.vaMarker[ 0 ].sHash ).toBe( aPlain.vaMarker[ 0 ].sHash );
})
