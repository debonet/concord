"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { faRemapOperation } = require( "../scripts/artifact-remapping.js" );
const {
  faSpecificationIntegrity, fsHashVersion1
} = require( "../scripts/specification-integrity.js" );
const { fzAssign } = faRemapOperation();
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sRoot = path.join( __dirname, "../../../tmp/concord-remap-command-unit" );
const sBody = "Remap assigns stable ids to newly declared test and implementation groups.";
const sHash = fsHashForText( sBody );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-taoc14
// @proves s-0f981a
// @proves s-4iu1qg
// @proves s-gkuiyl
// @proves s-pe5j7a
// @proves s-ps7py0
// @proves s-k7b2mt
// @proves s-72ad21
// @proves s-2130ed
// @proves s-813df2
// @proves s-20552a
// @proves s-x3n6kf
// @proves s-q3c7wx
// @proves s-t8m5qd
// @proves s-v3c8nj
// @proves s-qanmto
// @proves s-prlvd3
// @proves s-2v19xc
// @proves s-4c06a8
// @proves s-mx8jeo
// @proves s-59mrx2
// @proves s-l1z6pu
/* {#ut-pe85si} */ test( "assigns test and implementation identities and preserves them on repeat", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src", "test" ],
    ignored_directories: [],
    implementation_identity_version: 1
  });
  fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
    "# Remap\n\n* {#s-rem001} " + sBody + "\n"
      + "* {#s-?parent} Base rule.\n"
      + "* {#s-rd0001} {s-?parent} applied to the cli.\n" );
  fs.writeFileSync( path.join( sRoot, "src", "implementation.js" ),
    "// @implements s-rem001@" + sHash + "\n"
      + "// @tested-by #t-abc123\nfunction implementation() {}\n" );
  fs.writeFileSync( path.join( sRoot, "test", "implementation.test.js" ),
    "// @proves s-rem001@" + sHash + "\n"
      + '/* {#ut-?} */ test( "new identity", () => {} );\n'
      + '/* {#t-abc123 kind=unit} */ test( "legacy identity", () => {} );\n' );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText ))).toBe( 0 );

  const sTest = fs.readFileSync(
    path.join( sRoot, "test", "implementation.test.js" ), "utf8"
  );
  const sCode = fs.readFileSync(
    path.join( sRoot, "src", "implementation.js" ), "utf8"
  );
  expect( sTest ).toMatch( /\{#ut-[a-z0-9]{6}\}/ );
  expect( sTest ).toContain( "{#ut-abc123}" );
  expect( sTest ).not.toContain( "{#t-abc123" );
  expect( sCode ).toMatch( /\/\/ #im-[a-f0-9]{8}/ );
  expect( sCode ).toContain( "@tested-by #ut-abc123" );
  expect( sCode ).not.toContain( "@tested-by #t-abc123" );
  expect( sCode ).toMatch(
    /@implements s-rem001\n\/\/ @tested-by #ut-abc123\n\/\/ #im-[a-f0-9]{8}\nfunction implementation/
  );
  expect( sTest ).toContain( "// @proves s-rem001\n" );
  const sSpec = fs.readFileSync(
    path.join( sRoot, "specs", "remap.md" ), "utf8"
  );
  const sParentId = sSpec.match(
    /\{#(s-[a-z0-9]{6})\} Base rule\./
  )[ 1 ];
  expect( sSpec ).toContain(
    "* {#s-rd0001} {" + sParentId + "} applied to the cli."
  );
  const aIntegrity = JSON.parse( fs.readFileSync(
    path.join( sRoot, ".concord", "specification-hashes.json" ), "utf8"
  ));
  expect( aIntegrity.statements[ "s-rem001" ] ).toMatchObject({ status: "active" });
  expect( aIntegrity.statements[ "s-rem001" ].hash ).toMatch( /^[a-f0-9]{64}$/ );
  expect( aIntegrity.statements[ "s-rd0001" ] ).toMatchObject({ status: "active" });
  const aFinalContext = faContextModel( sRoot );
  const aFinalReader = aFinalContext.reader;
  const aFinalRead = aFinalReader.faFilesRead();
  const aFinalModel = faModel({
    vaSpec: aFinalReader.fvaSpec(),
    vaTest: aFinalReader.fvaTest(),
    ...aFinalRead,
    aFiles: aFinalReader,
    aParseCache: aFinalReader.aParseCache
  });
  const aFinalIntegrity = faSpecificationIntegrity( sRoot, aFinalModel );
  expect( aFinalIntegrity.vaViolation ).toEqual([]);
  expect( aFinalIntegrity.aNext.statements[ "s-rd0001" ].hash )
    .toBe( aIntegrity.statements[ "s-rd0001" ].hash );
  expect( vsOutput.join( "" )).toMatch( /ut-[a-z0-9]{6}/ );
  expect( vsOutput.join( "" )).toMatch( /#im-[a-f0-9]{8}/ );

  const sTestAfterFirst = sTest;
  const sCodeAfterFirst = sCode;
  const aSecond = faContextModel( sRoot );
  expect( aSecond.sProblem ).toBe( null );
  const vsSecondOutput = [];
  const fWriteText = jest.spyOn( aSecond.reader, "fWriteText" );
  expect( fzAssign( aSecond.reader, ( sText ) => vsSecondOutput.push( sText ))).toBe( 0 );
  expect( vsSecondOutput ).toEqual([]);
  expect( fWriteText ).not.toHaveBeenCalled();
  expect( fs.readFileSync(
    path.join( sRoot, "test", "implementation.test.js" ), "utf8"
  )).toBe( sTestAfterFirst );
  expect( fs.readFileSync(
    path.join( sRoot, "src", "implementation.js" ), "utf8"
  )).toBe( sCodeAfterFirst );

  const aLegacyContext = faContextModel( sRoot );
  const aLegacyReader = aLegacyContext.reader;
  const aLegacyRead = aLegacyReader.faFilesRead();
  const aLegacyModel = faModel({
    vaSpec: aLegacyReader.fvaSpec(),
    vaTest: aLegacyReader.fvaTest(),
    ...aLegacyRead,
    aFiles: aLegacyReader,
    aParseCache: aLegacyReader.aParseCache
  });
  const vaStatement = aLegacyModel.vaMarker.filter(( aMarker ) => (
    aMarker.sType === "s" && aMarker.sId !== null
  ));
  const aVersion1 = {
    version: 1,
    statements: Object.fromEntries( vaStatement.map(( aMarker ) => [
      aMarker.sId,
      { hash: fsHashVersion1( aMarker ), status: "active" }
    ]))
  };
  const sLedgerPath = path.join( sRoot, ".concord", "specification-hashes.json" );
  const sSpecBeforeMigration = fs.readFileSync(
    path.join( sRoot, "specs", "remap.md" ), "utf8"
  );
  fs.writeFileSync( sLedgerPath, JSON.stringify( aVersion1 ), "utf8" );

  const aMigrationContext = faContextModel( sRoot );
  const vsMigrationOutput = [];
  expect( fzAssign( aMigrationContext.reader,
    ( sText ) => vsMigrationOutput.push( sText ))).toBe( 0 );

  const aMigratedLedger = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  expect( aMigratedLedger.version ).toBe( 2 );
  expect( Object.values( aMigratedLedger.statements ).every(( aEntry ) => (
    aEntry.algorithmVersion === 2
  ))).toBe( true );
  expect( fs.readFileSync(
    path.join( sRoot, "specs", "remap.md" ), "utf8"
  )).toBe( sSpecBeforeMigration );
  expect( vsMigrationOutput.join( "" )).toContain( "recorded 3 statement hashes" );

  const sChangedId = vaStatement[ 0 ].sId;
  const aChangedVersion1 = {
    ...aVersion1,
    statements: {
      ...aVersion1.statements,
      [ sChangedId ]: { hash: "0".repeat( 64 ), status: "active" }
    }
  };
  const sBadLedger = JSON.stringify( aChangedVersion1 );
  const sSpecBeforeRefusal = fs.readFileSync(
    path.join( sRoot, "specs", "remap.md" ), "utf8"
  );
  fs.writeFileSync( sLedgerPath, sBadLedger, "utf8" );
  const aRefusalContext = faContextModel( sRoot );
  expect(() => fzAssign( aRefusalContext.reader, () => {} ))
    .toThrow( new RegExp( "immutable specification #" + sChangedId ));
  expect( fs.readFileSync( sLedgerPath, "utf8" )).toBe( sBadLedger );
  expect( fs.readFileSync(
    path.join( sRoot, "specs", "remap.md" ), "utf8"
  )).toBe( sSpecBeforeRefusal );
});

// @proves s-q3m7a2
// @proves s-t6k1p9
/* {#ut-vb82dn} */ test( "rewrites implementation and hand-check refs and prints one output row each", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src" ],
    ignored_directories: []
  });
  fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
    "# Remap\n\n* {#m-abc123} Retained human intent.\n"
      + "* {#s-chk123} A current specification marker.\n"
  );
  fs.writeFileSync( path.join( sRoot, "src", "implementation.js" ),
    "// @implements s-abc123\nfunction first() {}\n\n"
      + "// @implements s-abc123\nfunction second() {}\n\n"
      + "// @checks i-chk123@1234567\nfunction checked() {}\n"
  );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText )))
    .toBe( 0 );

  const vaRows = vsOutput.join( "" ).trim().split( "\n" )
    .filter(( sLine ) => sLine.includes( " -> " ));
  expect( vaRows ).toEqual([
    "src/implementation.js:1  s-abc123 -> m-abc123",
    "src/implementation.js:4  s-abc123 -> m-abc123",
    "src/implementation.js:7  i-chk123 -> s-chk123"
  ]);
  expect( fs.readFileSync(
    path.join( sRoot, "src", "implementation.js" ), "utf8"
  )).toContain( "// @checks s-chk123\n" );
});

// @proves s-2130ed
// @proves s-813df2
/* {#ut-08ea0i} */ test( "remap retires deleted statement ids with their hashes and refuses reuse", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    languages: [ "javascript" ],
    read_directories: [ "specs" ],
    ignored_directories: []
  });
  const sPath = path.join( sRoot, "specs", "remap.md" );
  const sOriginal = "# Remap\n\n* {#s-rem001 <arch} The original obligation.\n";
  fs.writeFileSync( sPath, sOriginal );

  const aInitial = faContextModel( sRoot );
  const vsInitial = [];
  expect( fzAssign( aInitial.reader, ( sText ) => vsInitial.push( sText ))).toBe( 0 );
  const sLedgerPath = path.join( sRoot, ".concord", "specification-hashes.json" );
  const aInitialLedger = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  const sOriginalHash = aInitialLedger.statements[ "s-rem001" ].hash;
  expect( aInitialLedger.statements[ "s-rem001" ].status ).toBe( "active" );

  fs.writeFileSync( sPath, "# Remap\n" );
  const aDelete = faContextModel( sRoot );
  const vsDelete = [];
  expect( fzAssign( aDelete.reader, ( sText ) => vsDelete.push( sText ))).toBe( 0 );
  const aRetiredLedger = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  expect( aRetiredLedger.statements[ "s-rem001" ]).toEqual({
    algorithmVersion: 2,
    hash: sOriginalHash,
    status: "retired"
  });
  expect( vsDelete.join( "" )).toContain( "recorded 1 statement hashes" );

  fs.writeFileSync( sPath,
    "# Remap\n\n* {#s-rem001 <arch} A replacement reuses the retired id.\n"
  );
  const aReuse = faContextModel( sRoot );
  expect(() => fzAssign( aReuse.reader, () => {} ))
    .toThrow( /retired specification id #s-rem001 may not be reused/ );
  expect( JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ))
    .statements[ "s-rem001" ]).toEqual({
    algorithmVersion: 2,
    hash: sOriginalHash,
    status: "retired"
  });
});

// @proves s-60d2be
// @proves s-68ab71
/* {#ut-h2z2c8} */ test( "strips specification-root hashes even when the target is dangling", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs" ],
    ignored_directories: []
  });
  const sPath = path.join( sRoot, "specs", "root.md" );
  fs.writeFileSync( sPath,
    "# Root\n\n* {#s-root01 <s-gone01@1234567} Retained dangling root.\n"
  );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText ))).toBe( 0 );
  expect( fs.readFileSync( sPath, "utf8" )).toContain(
    "{#s-root01 <s-gone01}"
  );
  expect( fs.readFileSync( sPath, "utf8" )).not.toContain( "@1234567" );
  expect( vsOutput.join( "" )).toContain( "recorded 1 statement hashes" );
});

// @proves s-4iu1qg
/* {#ut-tgg7ob} */ test( "migration stores the legacy location identity after the whole directive group", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src", "test" ],
    ignored_directories: []
  });
  fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
    "# Remap\n\n* {#s-rem001} " + sBody + "\n" );
  const sOriginalCode = "// @implements s-rem001@" + sHash + "\n"
    + "// @tested-by #ut-abc123\nfunction implementation() {}\n";
  const sPathCode = path.join( sRoot, "src", "implementation.js" );
  fs.writeFileSync( sPathCode, sOriginalCode );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText ), true ))
    .toBe( 0 );

  const sLegacyIdentity = crypto.createHash( "sha256" )
    .update( "src/implementation.js:whole-file", "utf8" )
    .digest( "hex" ).slice( 0, 8 );
  expect( fs.readFileSync( sPathCode, "utf8" )).toBe(
    sOriginalCode.replace( "// @implements s-rem001@" + sHash,
      "// @implements s-rem001" ).replace(
      "// @tested-by #ut-abc123\n",
      "// @tested-by #ut-abc123\n// #im-" + sLegacyIdentity + "\n"
    )
  );
  expect( JSON.parse( fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" ))
    .implementation_identity_version ).toBe( 1 );
  expect( vsOutput.join( "" )).toContain( "#im-" + sLegacyIdentity );
});

// @proves s-4iu1qg
/* {#ut-0uoxn3} */ test( "refuses duplicate implementation identities without changing source or settings", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src", "test" ],
    ignored_directories: [],
    implementation_identity_version: 1
  });
  fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
    "# Remap\n\n* {#s-rem001} " + sBody + "\n" );
  const sOriginalCode = "// @implements s-rem001@" + sHash + "\n"
    + "// #im-11111111\nfunction first() {}\n\n"
    + "// @implements s-rem001@" + sHash + "\n"
    + "// #im-11111111\nfunction second() {}\n";
  const sPathCode = path.join( sRoot, "src", "implementation.js" );
  fs.writeFileSync( sPathCode, sOriginalCode );
  const sOriginalConfig = fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  expect(() => fzAssign( aContext.reader, () => {}, true ))
    .toThrow( /duplicate implementation-group identity/ );
  expect( fs.readFileSync( sPathCode, "utf8" )).toBe( sOriginalCode );
  expect( fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" ))
    .toBe( sOriginalConfig );
});

// @proves s-q3b9vc
/* {#ut-9du7l4} */ test( "assigns every spec marker type, retargets roots, and preserves literal placeholders", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: []
  });
  const sOriginal = [
    "# Remap placeholders",
    "",
    "* {#m-?reason} The motive words stay exact.",
    "* {#s-?rule <m-?reason} The rule words stay exact.",
    "* {#p-?pointer >specs/remap.md} The pointer words stay exact.",
    "* {#d-?definition} **Widget** — a named definition.",
    "* {#i-?check} **Do:** press. **Look for:** a widget.",
    "* {#g-?guidance for=fixer} Guidance words stay exact.",
    "* The inline literal `{#s-?}` stays unchanged.",
    "",
    "```text",
    "{#m-?example}",
    "```",
    ""
  ].join( "\n" );
  const sPathSpec = path.join( sRoot, "specs", "remap.md" );
  fs.writeFileSync( sPathSpec, sOriginal );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText ))).toBe( 0 );

  const sAssigned = fs.readFileSync( sPathSpec, "utf8" );
  const vaAssigned = Array.from(
    sAssigned.matchAll( /\{#((?:s|p|d|m|i|g)-[a-z0-9]{6})/g ),
    ( vaMatch ) => vaMatch[ 1 ]
  );
  expect( vaAssigned ).toHaveLength( 6 );
  expect( new Set( vaAssigned ).size ).toBe( 6 );
  expect( vaAssigned.map(( sId ) => sId.slice( 0, 1 )).sort() )
    .toEqual([ "d", "g", "i", "m", "p", "s" ]);
  const sMotiveId = sAssigned.match( /\{#(m-[a-z0-9]{6})\}/ )[ 1 ];
  expect( sAssigned ).toContain(
    "<" + sMotiveId + "}"
  );
  expect( sAssigned ).toContain( "The motive words stay exact." );
  expect( sAssigned ).toContain( "The rule words stay exact." );
  expect( sAssigned ).toContain( "The pointer words stay exact." );
  expect( sAssigned ).toContain( "**Widget** — a named definition." );
  expect( sAssigned ).toContain( "**Do:** press. **Look for:** a widget." );
  expect( sAssigned ).toContain( "Guidance words stay exact." );
  expect( sAssigned ).toContain( "The inline literal `{#s-?}` stays unchanged." );
  expect( sAssigned ).toContain( "{#m-?example}" );
  expect( vsOutput.join( "" ).trim().split( "\n" )).toHaveLength( 8 );
});
