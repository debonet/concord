"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { faOverlay, fsDiffForOverlay } = require( "../scripts/concord-overlay.js" );
const {
  sPathConcord, fzCleanCache, fsConcordJson, fsWithoutConcordTiming
} = require( "../../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join( sDirRepo, "tmp", "side-files-overlay-unit-" + process.pid );
const asText = { "s-sid001": "The artifact implements this rule." };
const fsHashText = ( sText ) => crypto.createHash( "sha1" )
  .update( sText.replace( /\s+/g, " " ).trim(), "utf8" )
  .digest( "hex" ).slice( 0, 7 );
const fsRef = ( sId ) => sId + "@" + fsHashText( asText[ sId ]);
const sSpec = [
  "# Fixture",
  "",
  "> {#m-sid000} Artifact implementation rule",
  "",
  "## Sidecar rules",
  "",
  "* {#s-sid001 <m-sid000@"
    + fsHashText( "Artifact implementation rule" ) + "} "
    + asText[ "s-sid001" ],
  "* {#s-sid002} The artifact remains a distinct implementation target.",
  "* {#i-sid003} **Do:** inspect the artifact. **Look for:** its bytes.",
  "* {#g-sid004 for=fixer} Keep the artifact readable.",
  ""
].join( "\n" );
const sTest = [
  "// @proves " + fsRef( "s-sid001" ),
  "/* {#t-art001} */ test( \"the artifact rule\", () => {} );",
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

// @proves s-fh39a3
/* {#ut-al12f3} */ test( "a sidecar diff that changes target content is rejected", () => {
  fWriteTree({
    "src/artifact.json": "{\n  \"x\": 1\n}\n",
    "src/artifact.json.concord": [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,2 +1,2 @@",
      " {",
      "-  \"x\": 1",
      "+@implements s-sid001@0000000",
      ""
    ].join( "\n" )
  });
  const sOut = faRun([ "diagnostics" ]).sOut;
  expect( fSection( sOut, "side files that are not read" )?.join( "\n" ))
    .toContain( "may not remove or change target lines" );
  expect( sOut ).toContain( "side files that are not read (1)" );
  const sPath = "src/artifact.json";
  const sSidecar = sPath + ".concord";
  const sHeaders = [ "--- a/" + sPath, "+++ b/" + sPath ];
  const vsBadPatch = [
    [
      [ "--- a/other.json", "+++ b/other.json", "@@ -0,0 +1,1 @@",
        "+@implements " + fsRef( "s-sid001" ), "" ].join( "\n" ),
      "diff target headers do not match"
    ],
    [ sHeaders.concat([ "not a hunk", "" ]).join( "\n" ),
      "malformed unified diff hunk header" ],
    [ sHeaders.concat([ "@@ -2,0 +1,1 @@", "+@implements "
      + fsRef( "s-sid001" ), "" ]).join( "\n" ),
      "diff hunk position is stale or ambiguous" ],
    [ sHeaders.concat([ "@@ -0,0 +1,1 @@", "+ordinary text", "" ]).join( "\n" ),
      "diff additions must be Concord directives" ],
    [ sHeaders.concat([ "@@ -1,1 +1,1 @@", " wrong", "" ]).join( "\n" ),
      "diff context does not match target exactly" ],
    [ sHeaders.concat([ "@@ -0,0 +1,1 @@", "!malformed", "" ]).join( "\n" ),
      "malformed unified diff line" ],
    [ sHeaders.concat([ "@@ -0,0 +1,2 @@", "+@implements "
      + fsRef( "s-sid001" ), "" ]).join( "\n" ),
      "unified diff hunk line counts do not match" ],
    [ sHeaders.concat([ "@@ -1,1 +1,1 @@", " {", "" ]).join( "\n" ),
      "diff context does not match target exactly" ]
  ];
  vsBadPatch.forEach(([ sPatch, sReason ]) => {
    const aOverlay = faOverlay( "first\n", sPath, sSidecar, sPatch );
    expect( aOverlay ).toMatchObject({ bOk: false, sReason });
  });
  const aWithoutDirectives = faOverlay(
    "first\n", sPath, sSidecar,
    sHeaders.concat([ "@@ -1,1 +1,1 @@", " first", "" ]).join( "\n" )
  );
  expect( aWithoutDirectives ).toMatchObject({
    bOk: false, sReason: "diff sidecar adds no Concord directives"
  });
  const aOmittedHunkCounts = faOverlay(
    "first\n", sPath, sSidecar,
    sHeaders.concat([ "@@ -1 +1 @@", " first", "" ]).join( "\n" )
  );
  expect( aOmittedHunkCounts ).toMatchObject({
    bOk: false, sReason: "diff sidecar adds no Concord directives"
  });
  const aLaterInsertion = faOverlay(
    "first\nsecond\n", sPath, sSidecar, sHeaders.concat([
      "@@ -1,0 +2,1 @@",
      "+@implements " + fsRef( "s-sid001" ),
      ""
    ]).join( "\n" )
  );
  expect( aLaterInsertion ).toMatchObject({
    bOk: true,
    sText: "first\n@implements " + fsRef( "s-sid001" ) + "\nsecond\n",
    vnLineMap: [ 1, null, 2 ]
  });
  const aEmptyDiff = faOverlay(
    "first\n", sPath, sSidecar, sHeaders.concat([ "" ]).join( "\n" )
  );
  expect( aEmptyDiff ).toMatchObject({
    bOk: false, sReason: "diff sidecar adds no Concord directives"
  });
  const aDeletion = faOverlay( "first\n", sPath, sSidecar, [
    ...sHeaders,
    "@@ -1,1 +1,1 @@",
    "-first",
    "+@implements " + fsRef( "s-sid001" )
  ].join( "\n" ));
  expect( aDeletion ).toMatchObject({
    bOk: false,
    sReason: "diff sidecars may not remove or change target lines"
  });
  const aNoFinalNewlineBeforeAddition = faOverlay( "first", sPath, sSidecar, [
    ...sHeaders,
    "@@ -1,1 +1,2 @@",
    " first",
    "\\ No newline at end of file",
    "+@implements " + fsRef( "s-sid001" )
  ].join( "\n" ));
  expect( aNoFinalNewlineBeforeAddition ).toMatchObject({ bOk: false });
  const aNoFinalNewlineAfterAddition = faOverlay( "first", sPath, sSidecar, [
    ...sHeaders,
    "@@ -1,1 +1,2 @@",
    " first",
    "+@implements " + fsRef( "s-sid001" ),
    "\\ No newline at end of file",
    ""
  ].join( "\n" ));
  expect( aNoFinalNewlineAfterAddition ).toMatchObject({
    bOk: true,
    sText: "first\n@implements " + fsRef( "s-sid001" ),
    vnLineMap: [ 1, null ]
  });
  const aOrphanNoFinalNewline = faOverlay( "first\n", sPath, sSidecar, [
    ...sHeaders,
    "\\ No newline at end of file",
    "@@ -0,0 +1,1 @@",
    "+@implements " + fsRef( "s-sid001" ),
    ""
  ].join( "\n" ));
  expect( aOrphanNoFinalNewline ).toMatchObject({ bOk: false });
  const aRepeatedNoFinalNewline = faOverlay( "first", sPath, sSidecar, [
    ...sHeaders,
    "@@ -1,1 +1,1 @@",
    " first",
    "\\ No newline at end of file",
    "\\ No newline at end of file",
    ""
  ].join( "\n" ));
  expect( aRepeatedNoFinalNewline ).toMatchObject({ bOk: false });
  const aNoFinalNewlineNotAtEnd = faOverlay( "first\nsecond", sPath, sSidecar, [
    ...sHeaders,
    "@@ -1,1 +1,2 @@",
    " first",
    "\\ No newline at end of file",
    "+@implements " + fsRef( "s-sid001" ),
    ""
  ].join( "\n" ));
  expect( aNoFinalNewlineNotAtEnd ).toMatchObject({ bOk: false });
});

// @proves s-fh39a3
/* {#ut-0kd6bk} */ test( "a no-final-newline marker must match the target's final newline state", () => {
  const aOverlay = faOverlay( "first\n", "src/artifact.json",
    "src/artifact.json.concord", [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,1 +1,1 @@",
      " first",
      "\\ No newline at end of file",
      ""
    ].join( "\n" )
  );
  expect( aOverlay ).toMatchObject({
    bOk: false,
    sReason: "malformed unified diff line"
  });
});

// @proves s-fh39a3
/* {#ut-oopbh1} */ test( "a unified diff sidecar must add at least one directive", () => {
  const aOverlay = faOverlay( "first\n", "src/artifact.json",
    "src/artifact.json.concord", [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,1 +1,1 @@",
      " first",
      ""
    ].join( "\n" )
  );
  expect( aOverlay ).toMatchObject({
    bOk: false,
    sReason: "diff sidecar adds no Concord directives"
  });
});

// @proves s-yecw0i
// @proves s-n6yjkn
/* {#ut-l3ip7c} */ test( "sidecar overlay normalizes legacy and insertion diff formats", () => {
  const sTarget = "{\n  \"value\": 1\n}\n";
  const sDirective = "@implements " + fsRef( "s-sid001" );
  const aLegacy = faOverlay(
    sTarget, "src/artifact.json", "src/artifact.json.concord", sDirective
  );
  expect( aLegacy ).toMatchObject({
    bOk: true,
    bLegacy: true,
    sText: sDirective + "\n" + sTarget,
    vnLineMap: [ null, 1, 2, 3 ],
    vaDirective: [ expect.objectContaining({
      sText: sDirective,
      nSidecarLine: 1,
      nVirtualLine: 1
    })]
  });

  const aDiff = faOverlay(
    sTarget, "src/artifact.json", "src/artifact.json.concord", [
      "--- a/src/artifact.json",
      "+++ b/src/artifact.json",
      "@@ -1,0 +2,1 @@",
      "+" + sDirective,
      ""
    ].join( "\n" )
  );
  expect( aDiff ).toMatchObject({
    bOk: true,
    bLegacy: false,
    sText: "{\n" + sDirective + "\n  \"value\": 1\n}\n",
    vnLineMap: [ 1, null, 2, 3 ],
    vaDirective: [ expect.objectContaining({
      sText: sDirective,
      nVirtualLine: 2
    })]
  });
  expect( sTarget ).toBe( "{\n  \"value\": 1\n}\n" );
});

// @proves s-n6yjkn
// @proves s-wt7bpq
// @proves s-j0al1g
/* {#ut-pn9hja} */ test( "overlay diff preserves the target and serializes inserted lines", () => {
  const sTarget = "first\nsecond\n";
  const sVirtual = "first\n@implements " + fsRef( "s-sid001" )
    + "\nsecond\n";
  expect( fsDiffForOverlay(
    sTarget, "src/artifact.json", sVirtual, [ 1, null, 2 ]
  )).toBe([
    "--- a/src/artifact.json",
    "+++ b/src/artifact.json",
    "@@ -1,0 +2,1 @@",
    "+@implements " + fsRef( "s-sid001" ),
    ""
  ].join( "\n" ));
  expect( sTarget ).toBe( "first\nsecond\n" );
  const sBodyVirtual = [
    "first",
    "@implements " + fsRef( "s-sid001" ),
    "@tested-by #ut-xyz789",
    "#im-12345678",
    "second",
    "@checks c-check01",
    "third",
    ""
  ].join( "\n" );
  const sBodyTarget = "first\nsecond\nthird\n";
  expect( fsDiffForOverlay(
    sBodyTarget, "src/artifact.json", sBodyVirtual,
    [ 1, null, null, null, 2, null, 3 ]
  )).toBe([
    "--- a/src/artifact.json",
    "+++ b/src/artifact.json",
    "@@ -1,0 +2,3 @@",
    "+@implements " + fsRef( "s-sid001" ),
    "+@tested-by #ut-xyz789",
    "+#im-12345678",
    "@@ -2,0 +6,1 @@",
    "+@checks c-check01",
    ""
  ].join( "\n" ));
  expect( sBodyTarget ).toBe( "first\nsecond\nthird\n" );
  expect(() => fsDiffForOverlay(
    sTarget, "src/artifact.json", "unmapped\n", [ null ]
  )).toThrow( "sidecar line map does not cover the target" );
});
