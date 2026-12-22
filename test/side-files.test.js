"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const { faGraph } = require( "../modules/module-df1928771e9f36ba/scripts/context.js" );
const { faTreeData } = require( "../modules/module-eda7f67fd878cf6f/scripts/tree.js" );
const { faOverlay, fsDiffForOverlay } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-overlay.js" );
const {
  sPathConcord, fzCleanCache, fsConcordJson, fsWithoutConcordTiming
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "side-files-" + process.pid );
const asText = {
  "s-sid001": "The artifact implements this rule.",
  "s-sid002": "The artifact remains a distinct implementation target.",
  "i-sid003": "**Do:** inspect the artifact. **Look for:** its bytes.",
  "g-sid004": "Keep the artifact readable."
};
const fsHashText = ( sText ) => crypto.createHash( "sha1" )
  .update( sText.replace( /\s+/g, " " ).trim(), "utf8" )
  .digest( "hex" ).slice( 0, 7 );
const fsHashBytes = ( yBytes ) => crypto.createHash( "sha1" )
  .update( yBytes ).digest( "hex" ).slice( 0, 7 );
const fsRef = ( sId ) => sId + "@" + fsHashText( asText[ sId ]);
const sSpec = [
  "# Fixture",
  "",
  "> {#m-sid000} Artifact implementation rule",
  "",
  "## Sidecar rules",
  "",
  "* {#s-sid001 <m-sid000} "
    + asText[ "s-sid001" ],
  "* {#s-sid002} " + asText[ "s-sid002" ],
  "* {#i-sid003} " + asText[ "i-sid003" ],
  "* {#g-sid004 for=fixer} " + asText[ "g-sid004" ],
  ""
].join( "\n" );
const sTest = [
  "// @proves " + fsRef( "s-sid001" ),
  "/* {#ut-art001} */ test( \"the artifact rule\", () => {} );",
  ""
].join( "\n" );

const fWrite = ( sPathRel, xBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, xBody );
};

const fWriteTree = ( asBody ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWrite( "concord.json", fsConcordJson());
  fWrite( "specs/a.md", sSpec );
  fWrite( "test/artifact.test.js", sTest );
  Object.entries( asBody ).forEach(([ sPath, xBody ]) => fWrite( sPath, xBody ));
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const vsCommandArg = vsArg;
  const sIntegrityPath = path.join(
    sDirFixture, ".concord", "specification-hashes.json"
  );
  if( vsCommandArg[ 0 ] !== "remap" && !fs.existsSync( sIntegrityPath )){
    const vaSource = [];
    const fSnapshot = ( sDir ) => fs.readdirSync( sDir, { withFileTypes: true })
      .forEach(( aEntry ) => {
        const sPath = path.join( sDir, aEntry.name );
        if( aEntry.isDirectory() ){
          if( aEntry.name !== ".concord" ){ fSnapshot( sPath ); }
          return;
        }
        const sRel = path.relative( sDirFixture, sPath );
        if( sRel !== path.join( ".concord", "specification-hashes.json" )){
          vaSource.push([ sRel, fs.readFileSync( sPath ) ]);
        }
      });
    fSnapshot( sDirFixture );
    spawnSync(
      process.execPath, [ sPathConcord, "remap" ],
      { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    vaSource.forEach(([ sRel, sContents ]) => {
      const sPath = path.join( sDirFixture, sRel );
      fs.mkdirSync( path.dirname( sPath ), { recursive: true });
      fs.writeFileSync( sPath, sContents );
    });
    fzCleanCache( sDirFixture );
  }
  const aResult = spawnSync(
    process.execPath,
    [ sPathConcord ].concat( vsCommandArg ),
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sOut: aResult.stdout + fsWithoutConcordTiming( aResult.stderr )
  };
};

const fSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd < 0 ? undefined : nEnd )
    .map(( sLine ) => sLine.slice( 2 ));
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-pkmrq7
// @proves s-zpv3y7
// @proves s-yecw0i
// @proves s-i13kgq
// @proves s-n6yjkn
// @proves s-22a0wo
// @proves s-m4fr78
// @proves s-hux5ev
/* {#it-0e7gjp} */ test( "an eligible sidecar supplies the artifact's implementation links", () => {
  fWriteTree({
    "src/artifact.json": "{\"message\":\"hello\"}\n",
    "src/artifact.json.concord": [
      "@implements " + fsRef( "s-sid001" ),
      "@tested-by #ut-art001",
      "@checks " + fsRef( "i-sid003" ),
      "@follows " + fsRef( "g-sid004" ),
      ""
    ].join( "\n" )
  });
  const aRun = faRun([ "diagnostics" ]);
  expect( fs.readFileSync(
    path.join( sDirFixture, "src/artifact.json" ), "utf8"
  )).toBe( "{\"message\":\"hello\"}\n" );
  expect( aRun.cExit ).toBe( 0 );
  expect( fSection( aRun.sOut, "statements with no implementation link" ) )
    .toEqual([ expect.stringContaining( "s-sid002" ) ]);
  expect( fSection( aRun.sOut, "implementation files with no test link" ))
    .toEqual( [] );
  expect( fSection( aRun.sOut, "malformed, unresolved or stale code references" ))
    .toEqual( [] );
  expect( fSection( aRun.sOut, "side files that are not read" )).toEqual( [] );
  expect( faRun([ "query", "--sid", "s-sid001" ]).sOut )
    .toContain( "src/artifact.json.concord:1" );
  expect( faRun([ "query", "--guidance" ]).sOut )
    .toContain( "src/artifact.json.concord:4" );
  const aModel = faContextModel( sDirFixture ).aModel;
  const aContext = faGraph( aModel, "artifact implementation rule", "fixer" );
  const aCodeContext = aContext.vaNode.find(( aNode ) => (
    aNode.sKey === "src/artifact.json"
  ));
  expect( aCodeContext.sContent ).toContain(
    "1: {\"message\":\"hello\"}"
  );
  const aTree = faTreeData( aModel );
  expect( aTree.vaNode.some(( aNode ) => (
    aNode.sType === "c" && aNode.sText === "{\"message\":\"hello\"}"
  ))).toBe( true );
});

// @proves s-v7ww36
// @proves s-8qhv2d
// @proves s-r95w4f
/* {#it-he4q1k} */ test( "unread sidecars name their target problem and refuse the gate", () => {
  fWriteTree({
    "src/missing.json.concord": "@implements " + fsRef( "s-sid001" ) + "\n",
    "src/commentable.js": "// @implements " + fsRef( "s-sid001" ) + "\n",
    "src/commentable.js.concord": "@implements " + fsRef( "s-sid001" ) + "\n",
    "src/inner.concord": "",
    "src/inner.concord.concord": "@implements " + fsRef( "s-sid001" ) + "\n",
    "test/unowned.test.js": "test( \"fixture\", () => {} );\n",
    "test/unowned.test.js.concord": "@implements " + fsRef( "s-sid001" ) + "\n"
  });
  const aRun = faRun([ "diagnostics" ]);
  const vsBad = fSection( aRun.sOut, "side files that are not read" );
  expect( vsBad ).toEqual(expect.arrayContaining([
    expect.stringContaining( "src/missing.json.concord  (absent)" ),
    expect.stringContaining( "src/commentable.js.concord  (commentable)" ),
    expect.stringContaining( "src/inner.concord.concord  (side file)" ),
    expect.stringContaining( "test/unowned.test.js.concord  (test file)" )
  ]));
  expect( faRun([ "validate" ]).cExit ).toBe( 1 );
});

// @proves s-yecw0i
// @proves s-v7ww36
// @proves s-bw4530
// @proves s-473kbr
/* {#it-t6hhix} */ test( "test directives and malformed text in a sidecar are rejected", () => {
  fWriteTree({
    "src/artifact.json": "{}\n",
    "src/artifact.json.concord": [
      "@implements",
      "@proves " + fsRef( "s-sid001" ),
      "note text",
      ""
    ].join( "\n" )
  });
  const vsBad = fSection(
    faRun([ "diagnostics" ]).sOut, "malformed, unresolved or stale code references"
  );
  expect( vsBad ).toHaveLength( 3 );
  expect( vsBad.join( "\n" ) ).toContain( "src/artifact.json.concord:1" );
  expect( vsBad.join( "\n" ) ).toContain( "src/artifact.json.concord:2" );
  expect( vsBad.join( "\n" ) ).toContain( "src/artifact.json.concord:3" );
  const aModel = faContextModel( sDirFixture ).aModel;
  expect( aModel.aLines.vaCodeRefBad ).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sPath: "src/artifact.json.concord",
      sKind: "proves",
      sReason: "misplaced",
      sText: "@proves " + fsRef( "s-sid001" )
    })
  ]));
});

// @proves s-h9tc2m
/* {#it-uncew2} */ test( "sidecar-backed interactive checks hash the artifact's raw bytes", () => {
  const yBody = Buffer.from([ 0x00, 0xff, 0x20, 0x0a ]);
  fWriteTree({
    "src/artifact.bin": yBody,
    "src/artifact.bin.concord": "@checks " + fsRef( "i-sid003" ) + "\n"
  });
  fWrite( "test/interactive-passes.jsonl", JSON.stringify({
    sId: "i-sid003",
    sHash: fsHashText( asText[ "i-sid003" ]),
    sVerdict: "pass",
    sDate: "2026-11-09",
    sNote: "",
    asHashForTarget: { "src/artifact.bin": fsHashBytes( yBody ) }
  }) + "\n" );
  expect( faRun([ "query", "--interactive" ]).sOut ).toContain( "i-sid003  passed" );
  fWrite( "src/artifact.bin", Buffer.from([ 0x00, 0xff, 0x20, 0x0b ]) );
  expect( faRun([ "query", "--interactive" ]).sOut ).toContain( "i-sid003  stale" );
});

// @proves s-g8r0ur
/* {#it-riyrqp} */ test( "a diff-sidecar @checks group hashes only its mapped source region", () => {
  const sCheck = fsRef( "i-sid003" );
  const sArtifact = [
    "{",
    "  \"checked\": 2",
    "}",
    ""
  ].join( "\n" );
  fWriteTree({
    "src/artifact.json": sArtifact,
    "src/artifact.json.concord": [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,1 +1,2 @@",
      " {",
      "+@checks " + sCheck,
      ""
    ].join( "\n" )
  });
  expect( faRun([ "query", "--pass", "i-sid003" ]).cExit ).toBe( 0 );
  expect( faRun([ "query", "--interactive" ]).sOut ).toContain( "i-sid003  passed" );
  fWrite( "src/artifact.json", fs.readFileSync(
    path.join( sDirFixture, "src/artifact.json" ), "utf8"
  ).replace( "\"checked\": 2", "\"checked\": 7" ));
  expect( faRun([ "query", "--interactive" ]).sOut ).toContain( "i-sid003  stale" );
});

// @proves s-u2f7n7
/* {#it-btgnda} */ test( "assign rewrites a retyped implementation reference in a sidecar", () => {
  const sTypedSpec = [
    "# Fixture",
    "",
    "## Sidecar rules",
    "",
    "* {#i-sid001} **Do:** run the task. **Look for:** the result.",
    ""
  ].join( "\n" );
  fWriteTree({
    "src/artifact.bin": "x",
    "src/artifact.bin.concord": "@implements s-sid001@1234567\n"
  });
  fWrite( "specs/a.md", sTypedSpec );
  const aRun = faRun([ "remap" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sOut ).toContain(
    "src/artifact.bin.concord:1  s-sid001 -> i-sid001"
  );
  expect( fs.readFileSync(
    path.join( sDirFixture, "src/artifact.bin.concord" ), "utf8"
  )).toBe( "@implements i-sid001@1234567\n" );
});

// @proves s-k3sml3
/* {#it-6ofpfg} */ test( "a changed statement makes the sidecar reference stale", () => {
  fWriteTree({
    "src/artifact.bin": "x",
    "src/artifact.bin.concord": "@implements s-sid001@0000000\n"
  });
  expect( faRun([ "diagnostics" ]).sOut ).toContain(
    "src/artifact.bin.concord:1  lines 1-1  @implements s-sid001 (stale hash)"
  );
});

// @proves s-fh39a3
// @proves s-n6yjkn
// @proves s-wt7bpq
/* {#it-knl4op} */ test( "an insertion-only sidecar diff adds a body implementation region", () => {
  const sBody = "The artifact implements this rule.";
  fWriteTree({
    "src/artifact.json": "{\n  \"x\": 1\n}\n",
    "src/artifact.json.concord": [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,1 +1,3 @@",
      " {",
      "+@implements " + fsRef( "s-sid001" ),
      "+@tested-by #ut-art001",
      ""
    ].join( "\n" )
  });
  const aRun = faRun([ "diagnostics" ]);
  expect( fs.readFileSync(
    path.join( sDirFixture, "src/artifact.json" ), "utf8"
  )).toBe( "{\n  \"x\": 1\n}\n" );
  expect( aRun.cExit ).toBe( 0 );
  expect( fSection( aRun.sOut, "malformed, unresolved or stale code references" ))
    .toEqual( [] );
  expect( fSection( aRun.sOut, "statements with no implementation link" )
    .join( "\n" )).not.toContain( "s-sid001" );
  expect( faRun([ "query", "--sid", "s-sid001" ]).sOut )
    .toContain( "src/artifact.json.concord:5  lines 2-3" );
  fWriteTree({
    "src/second.json": "{\n  \"x\": 1\n}\n",
    "src/second.json.concord": [
      "--- a/src/second.json",
      "+++ b/src/second.json",
      "@@ -1,0 +2,1 @@",
      "+@implements " + fsRef( "s-sid001" ),
      ""
    ].join( "\n" )
  });
  const aRunNoContext = faRun([ "diagnostics" ]);
  expect( aRunNoContext.cExit ).toBe( 0 );
  expect( fSection( aRunNoContext.sOut,
    "malformed, unresolved or stale code references" )).toEqual( [] );
  expect( faRun([ "query", "--sid", "s-sid001" ]).sOut )
    .toContain( "src/second.json.concord:4  lines 2-3" );
  expect( faOverlay(
    "first\n", "src/default-counts.json", "src/default-counts.json.concord",
    [
      "--- a/src/default-counts.json",
      "+++ b/src/default-counts.json",
      "@@ -1 +1 @@",
      " first",
      ""
    ].join( "\n" )
  )).toMatchObject({
    bOk: false,
    sReason: "diff sidecar adds no Concord directives"
  });
  const sMappedTarget = "first\nsecond\n";
  const sMappedVirtual = "first\n@implements " + fsRef( "s-sid001" )
    + "\nsecond\n";
  expect( fsDiffForOverlay(
    sMappedTarget, "src/mapped.json", sMappedVirtual, [ 1, null, 2 ]
  )).toBe([
    "--- a/src/mapped.json",
    "+++ b/src/mapped.json",
    "@@ -1,0 +2,1 @@",
    "+@implements " + fsRef( "s-sid001" ),
    ""
  ].join( "\n" ));
  expect( fsDiffForOverlay(
    "first", "src/no-newline.json", "first\n{#t-abc123}", [ 1, null ]
  )).toContain( "@@ -1,0 +2,1 @@\n+{#t-abc123}" );
  expect(() => fsDiffForOverlay( "first\n", "src/mapped.json",
    "unmapped\n", [ null ]
  )).toThrow( "sidecar line map does not cover the target" );
});

// @proves s-tmfilh
/* {#it-abub43} */ test( "sidecar groups before JSON properties map each link to its original property", () => {
  fWriteTree({
    "src/dependencies.json": [
      "{",
      "  \"alpha\": \"1\",",
      "  \"beta\": \"2\",",
      "  \"gamma\": \"3\"",
      "}",
      ""
    ].join( "\n" ),
    "src/dependencies.json.concord": [
      "--- a/src/dependencies.json",
      "+++ b/src/dependencies.json",
      "@@ -1,1 +1,3 @@",
      " {",
      "+@implements " + fsRef( "s-sid001" ),
      "+@tested-by #ut-art001",
      "@@ -2,1 +4,3 @@",
      "   \"alpha\": \"1\",",
      "+@implements " + fsRef( "s-sid001" ),
      "+@tested-by #ut-art001",
      "@@ -3,3 +7,5 @@",
      "   \"beta\": \"2\",",
      "+@implements " + fsRef( "s-sid001" ),
      "+@tested-by #ut-art001",
      "   \"gamma\": \"3\"",
      " }",
      ""
    ].join( "\n" )
  });
  const aRun = faRun([ "diagnostics" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( fSection( aRun.sOut, "side files that are not read" )).toEqual( [] );
  expect( aRun.sOut ).not.toContain(
    "named test unit proves no statement implemented in this region"
  );
  const sSidOut = faRun([ "query", "--sid", "s-sid001" ]).sOut;
  expect( sSidOut ).toContain( "src/dependencies.json.concord:5  lines 2-2" );
  expect( sSidOut ).toContain( "src/dependencies.json.concord:9  lines 3-3" );
  expect( sSidOut ).toContain( "src/dependencies.json.concord:13  lines 4-5" );
  expect( fs.readFileSync(
    path.join( sDirFixture, "src/dependencies.json" ), "utf8"
  )).toContain( "\"gamma\": \"3\"" );
});

// @proves s-wt7bpq
/* {#it-ma9qjw} */ test( "an implementation region containing only inserted sidecar lines gets an empty source range", () => {
  fWriteTree({
    "src/empty.json": "",
  "src/empty.json.concord": [
      "--- a/src/empty.json",
      "+++ b/src/empty.json",
      "@@ -0,0 +1,2 @@",
      "+@implements " + fsRef( "s-sid001" ),
      "+@tested-by #ut-art001",
      ""
    ].join( "\n" )
  });
  const aRun = faRun([ "query", "--sid", "s-sid001" ]);
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sOut ).toContain( "src/empty.json.concord:4  empty source region" );
  const aGate = faRun([ "validate" ]);
  expect( aGate.cExit ).toBe( 1 );
  expect( aGate.sOut ).toContain(
    "unit test #ut-art001 must name exactly one implementation region; found 0"
  );
});
