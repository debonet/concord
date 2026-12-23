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
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsCompletenessLine } = require(
  "../scripts/diagnostic-completeness.js"
);
const { faAssignTestIdentity } = require(
  "../scripts/test-identity-remapping.js"
);
const { IdMinter } = require( "../../artifact-model/scripts/artifact-id-minting.js" );
const { fvaTestIdentityBad } = require( "../../project-index/scripts/test-identity-analysis.js" );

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

;

;

// @proves s-7yybm5
/* {#ut-13lrn4} */ test(
  "a missing implementation work file is reported without writing "
    + "a page", () => {
  const aRun = faRun([ "query",
    "--worklist", "missing-worklist.html", "--work",
    "missing-implementation.txt"
  ]);
  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sOut ).toContain( "no file at missing-implementation.txt" );
  expect( fs.existsSync( path.join( sDirFixture, "missing-worklist.html" )))
    .toBe( false );
});

;

;

;

;

;

// @proves s-eboekv
// @proves s-nvm4py
/* {#ut-hw56ie} */ test(
  "ends the report with the proven and total statement counts", () => {
  const sText = "The summary rule holds.";
  fWriteTree({
    [ sPathSpecA ]: fsSpecStmt( "A", [
      "* {#s-sum001} " + sText
    ], true ),
    [ sPathTestOne ]: fsTestLinking( "specs/a.md", [[ "s-sum001", sText ]])
  });
  const aRun = faRun([ "diagnostics" ]);
  expect( aRun.sOut ).toContain( "1 of 1 statements proved by a test" );
  expect( aRun.sOut ).not.toContain( "Open modularization recommendations" );
  expect( aRun.cExit ).toBe( 0 );
});

;

// @proves s-b1hxck
/* {#ut-p6crb0} */ test(
  "remap assigns either prefix-specific test identity placeholder", () => {
  fWriteFixture( "test/kind.test.js", [
    "/* {#ut-?} */ test( \"works\", () => {} );",
    "/* {#it-?} */ test( \"integrates\", () => {} );",
    ""
  ].join( "\n" ));
  const { reader, aModel } = faContextModel( sDirFixture );
  reader.faLanguageForPath = () => null;
  faAssignTestIdentity( reader, aModel, new IdMinter( new Set()));
  const sUpdated = fs.readFileSync(
    path.join( sDirFixture, "test/kind.test.js" ), "utf8"
  );
  assert.match( sUpdated, /\{#ut-[a-z0-9]{6}\}/ );
  assert.match( sUpdated, /\{#it-[a-z0-9]{6}\}/ );
});

// @proves s-6e627b
// @proves s-hwxj1z
// @proves s-ebe9ee
/* {#ut-2plz6g} */ test(
  "completeness summary counts each test kind and cross-module "
    + "integrations", () => {
  const aModel = {
    vaSpecParsed: [{ bComplete: false }],
    vaCallTest: [ { sTestKind: "unit" }, { sTestKind: "integration" },
      { sTestKind: "unclassified" } ],
    vaCode: [
      { sPath: "src/a.js", sText: "export const a = 1;" },
      { sPath: "src/b.js", sText: "export const b = 2;" }
    ],
    vaMarker: [],
    aLines: {
      vaImplements: [
        { sPath: "src/a.js", sId: "s-a", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 },
        { sPath: "src/b.js", sId: "s-b", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 }
      ],
      vaTestedBy: [
        { sPath: "src/a.js", sTestUnitId: "t-cross",
          sTestKind: "integration", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 },
        { sPath: "src/b.js", sTestUnitId: "t-cross",
          sTestKind: "integration", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 }
      ]
    }
  };
  const aMap = { vaPlaceholder: [], vaUnproved: [],
    vaNoImplementation: [], vaNoTestUnit: [] };
  assert.match( fsCompletenessLine( aModel, aMap ), new RegExp(
    "1 unit test; 1 integration test; 1 unclassified legacy test unit; "
      + "0 integration tests spanning modules"
  ));
});

// @proves s-6e627b
/* {#ut-htyt7z} */ test(
  "completeness counts only files under configured specification "
    + "directories", () => {
  const aModel = { vaSpecParsed: [
    { sPath: "specs/unfinished.md", bComplete: false },
    { sPath: "intent/human.md", bComplete: false },
    { sPath: "guidance/agent.md", bComplete: false }
  ], vaCallTest: [], vaCode: [], vaMarker: [] };
  const aMap = {
    vaPlaceholder: [], vaUnproved: [], vaNoImplementation: [], vaNoTestUnit: []
  };
  const reader = {
    aConfig: { dirs_specs: [ "specs" ] },
    fvsDirExpanded: () => [ "specs" ]
  };

  assert.match( fsCompletenessLine( aModel, aMap, reader ),
    /^Completeness: 1 incomplete spec;/ );
});
