"use strict";

const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-migrate.js" );

const sDirRepo = path.join( __dirname, ".." );

const fzRun = ( sText, vsArg = [], aExtra = {} ) => {
  let sOut = "";
  let sErr = "";
  let sWritten = null;
  const aDeps = {
    sPackageRoot: "/installed/concord",
    existsSync: ( sPath ) => sPath === "/fixture/AGENTS.md" && sText !== null,
    readFileSync: () => sText,
    writeFileSync: ( sPath, sContent, sEncoding ) => {
      assert.strictEqual( sPath, "/fixture/AGENTS.md" );
      assert.strictEqual( sEncoding, "utf8" );
      sWritten = sContent;
    },
    ...aExtra
  };
  const nExit = fzMain(
    vsArg, "/fixture", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
  );
  return { nExit, sOut, sErr, sWritten };
};

// @proves s-idlwf3@398beec
/* {#t-hmdmk5} */ test( "concord migrate updates only the old adoption marker and preserves CRLF", () => {
  const sBefore = [
    "# Project\r\n",
    "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.\r\n",
    "Keep this instruction.\r\n"
  ].join( "" );
  const aResult = fzRun( sBefore );
  assert.strictEqual( aResult.nExit, 0 );
  assert.strictEqual( aResult.sErr, "" );
  assert.match( aResult.sOut, /updated the adoption marker/ );
  assert.strictEqual( aResult.sWritten, [
    "# Project\r\n",
    "Read @/installed/concord/AGENTS.md before any other work; this project uses Concord.\r\n",
    "Keep this instruction.\r\n"
  ].join( "" ));
});

// @proves s-idlwf3@398beec
/* {#t-iscma6} */ test( "concord migrate updates the former opt-out marker", () => {
  const aResult = fzRun( "# Project\nThis project does not use ConcordSTC.\n" );
  assert.strictEqual( aResult.nExit, 0 );
  assert.match( aResult.sOut, /updated the opt-out marker/ );
  assert.strictEqual( aResult.sWritten,
    "# Project\nThis project does not use Concord.\n"
  );
});

// @proves s-idlwf3@398beec
/* {#t-c9go7a} */ test( "concord migrate leaves current markers untouched", () => {
  const sText = "Read @/installed/concord/AGENTS.md before any other work; this project uses Concord.\n";
  const aResult = fzRun( sText );
  assert.strictEqual( aResult.nExit, 0 );
  assert.match( aResult.sOut, /already uses the current name/ );
  assert.strictEqual( aResult.sWritten, null );

  const aNoMarker = fzRun( "# Project\nNo Concord marker here.\n" );
  assert.strictEqual( aNoMarker.nExit, 0 );
  assert.strictEqual( aNoMarker.sOut,
    "concord migrate: no legacy Concord marker found; nothing changed\n"
  );
  assert.strictEqual( aNoMarker.sWritten, null );
});

// @proves s-idlwf3@398beec
/* {#t-c65eze} */ test( "concord migrate rejects multiple markers without changing the file", () => {
  const aResult = fzRun( [
    "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.",
    "This project does not use Concord."
  ].join( "\n" ));
  assert.strictEqual( aResult.nExit, 1 );
  assert.match( aResult.sErr, /conflicting or duplicate/ );
  assert.strictEqual( aResult.sWritten, null );
});

// @proves s-idlwf3@398beec
/* {#t-3aznvc} */ test( "concord migrate reports missing AGENTS and rejects arguments", () => {
  const aMissing = fzRun( null );
  assert.strictEqual( aMissing.nExit, 0 );
  assert.match( aMissing.sOut, /not found; nothing changed/ );
  assert.strictEqual( aMissing.sWritten, null );

  const aArgs = fzRun( "", [ "--help" ] );
  assert.strictEqual( aArgs.nExit, 2 );
  assert.strictEqual( aArgs.sErr, "usage: concord migrate\n" );
  assert.strictEqual( aArgs.sWritten, null );
});

// @proves s-idlwf3@398beec
/* {#t-3ky8xl} */ test( "concord migrate uses filesystem defaults when dependencies are omitted", () => {
  const sDir = fs.mkdtempSync( path.join( process.cwd(), "tmp/concord-migrate-" ));
  try {
    const sAgents = path.join( sDir, "AGENTS.md" );
    fs.writeFileSync( sAgents, "This project does not use ConcordSTC.\n", "utf8" );
    let sOut = "";
    let sErr = "";
    const nExit = fzMain( [], sDir, ( s ) => { sOut += s; }, ( s ) => { sErr += s; } );

    assert.strictEqual( nExit, 0 );
    assert.strictEqual( sErr, "" );
    assert.match( sOut, /updated the opt-out marker/ );
    assert.strictEqual( fs.readFileSync( sAgents, "utf8" ), "This project does not use Concord.\n" );
  }
  finally {
    fs.rmSync( sDir, { recursive: true, force: true } );
  }
});

// @proves s-idlwf3@398beec
/* {#t-oal4wn} */ test( "the concord-migrate bin wrapper invokes the migration command", () => {
  const sDir = fs.mkdtempSync( path.join( sDirRepo, "tmp/concord-migrate-bin-" ));
  try{
    const sAgents = path.join( sDir, "AGENTS.md" );
    fs.writeFileSync( sAgents, "This project does not use ConcordSTC.\n", "utf8" );
    const aResult = spawnSync(
      process.execPath,
      [ path.join( sDirRepo, "bin/concord-migrate" ) ],
      { cwd: sDir, encoding: "utf8" }
    );
    assert.strictEqual( aResult.status, 0 );
    assert.match( aResult.stdout, /updated the opt-out marker/ );
    assert.strictEqual( aResult.stderr, "" );
    assert.strictEqual(
      fs.readFileSync( sAgents, "utf8" ),
      "This project does not use Concord.\n"
    );
  } finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});

// @proves s-idlwf3@398beec
/* {#t-8kn5k0} */ test( "name migration is idempotent on a real AGENTS file", () => {
  const sDir = fs.mkdtempSync( path.join( process.cwd(), "tmp/concord-migrate-idempotent-" ));
  try {
    const sAgents = path.join( sDir, "AGENTS.md" );
    fs.writeFileSync( sAgents,
      "This project does not use ConcordSTC.\nKeep this line.\n", "utf8"
    );
    let cWrite = 0;
    let sOut = "";
    let sErr = "";
    const fRun = () => fzMain(
      [], sDir, ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
      { writeFileSync: ( ...vaArg ) => {
        cWrite += 1;
        fs.writeFileSync( ...vaArg );
      }}
    );

    assert.strictEqual( fRun(), 0 );
    assert.strictEqual( fs.readFileSync( sAgents, "utf8" ),
      "This project does not use Concord.\nKeep this line.\n"
    );
    const sMigrated = fs.readFileSync( sAgents, "utf8" );
    sOut = "";
    assert.strictEqual( fRun(), 0 );
    assert.strictEqual( sErr, "" );
    assert.strictEqual( cWrite, 1 );
    assert.match( sOut, /already uses the current name/ );
    assert.strictEqual( fs.readFileSync( sAgents, "utf8" ), sMigrated );
  }
  finally {
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});

// @proves s-idlwf3@398beec
/* {#t-p97g7t} */ test( "concord migrate leaves a canonical opt-out unchanged", () => {
  const aResult = fzRun( "This project does not use Concord.\n" );
  assert.strictEqual( aResult.nExit, 0 );
  assert.match( aResult.sOut, /already uses the current name/ );
  assert.strictEqual( aResult.sWritten, null );
});

// @proves s-idlwf3@398beec
/* {#t-3i8dh4} */ test( "concord migrate preserves a legacy opt-out without a final newline", () => {
  const aResult = fzRun( "This project does not use ConcordSTC." );
  assert.strictEqual( aResult.nExit, 0 );
  assert.strictEqual( aResult.sErr, "" );
  assert.strictEqual( aResult.sWritten, "This project does not use Concord." );
});

// @proves s-idlwf3@398beec
/* {#t-bcwzvz} */ test( "the concord-migrate bin wrapper reports invalid arguments", () => {
  const aResult = spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin/concord-migrate" ), "--help" ],
    { cwd: sDirRepo, encoding: "utf8" }
  );
  assert.strictEqual( aResult.status, 2 );
  assert.strictEqual( aResult.stdout, "" );
  assert.strictEqual( aResult.stderr, "usage: concord migrate\n" );
});
