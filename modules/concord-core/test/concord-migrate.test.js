"use strict";

const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/concord-migrate.js" );

const sDirRepo = path.join( __dirname, "../../.." );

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

// @proves s-idlwf3
// @proves s-h8q2vp
/* {#ut-hmdmk5} */ test( "concord migrate updates only the old adoption marker and preserves CRLF", () => {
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

// @proves s-idlwf3
/* {#ut-iscma6} */ test( "concord migrate updates the former opt-out marker", () => {
  const aResult = fzRun( "# Project\nThis project does not use ConcordSTC.\n" );
  assert.strictEqual( aResult.nExit, 0 );
  assert.match( aResult.sOut, /updated the opt-out marker/ );
  assert.strictEqual( aResult.sWritten,
    "# Project\nThis project does not use Concord.\n"
  );
});

// @proves s-idlwf3
/* {#ut-c9go7a} */ test( "concord migrate leaves current markers untouched", () => {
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

// @proves s-idlwf3
/* {#ut-c65eze} */ test( "concord migrate rejects multiple markers without changing the file", () => {
  const aResult = fzRun( [
    "Read @~/@concord/AGENTS.md before any other work; this project uses ConcordSTC.",
    "This project does not use Concord."
  ].join( "\n" ));
  assert.strictEqual( aResult.nExit, 1 );
  assert.match( aResult.sErr, /conflicting or duplicate/ );
  assert.strictEqual( aResult.sWritten, null );
});

// @proves s-idlwf3
// @proves s-mv1cre
/* {#ut-3aznvc} */ test( "concord migrate reports missing AGENTS and rejects arguments", () => {
  const aMissing = fzRun( null );
  assert.strictEqual( aMissing.nExit, 0 );
  assert.match( aMissing.sOut, /not found; nothing changed/ );
  assert.strictEqual( aMissing.sWritten, null );

  const aArgs = fzRun( "", [ "--bogus" ] );
  assert.strictEqual( aArgs.nExit, 2 );
  assert.strictEqual( aArgs.sErr,
    "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply]]\n"
  );
  assert.strictEqual( aArgs.sWritten, null );
});

// @proves s-idlwf3
/* {#ut-3ky8xl} */ test( "concord migrate uses filesystem defaults when dependencies are omitted", () => {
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

// @proves s-idlwf3
/* {#ut-8kn5k0} */ test( "name migration is idempotent on a real AGENTS file", () => {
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

// @proves s-idlwf3
/* {#ut-p97g7t} */ test( "concord migrate leaves a canonical opt-out unchanged", () => {
  const aResult = fzRun( "This project does not use Concord.\n" );
  assert.strictEqual( aResult.nExit, 0 );
  assert.match( aResult.sOut, /already uses the current name/ );
  assert.strictEqual( aResult.sWritten, null );
});

// @proves s-idlwf3
/* {#ut-3i8dh4} */ test( "concord migrate preserves a legacy opt-out without a final newline", () => {
  const aResult = fzRun( "This project does not use ConcordSTC." );
  assert.strictEqual( aResult.nExit, 0 );
  assert.strictEqual( aResult.sErr, "" );
  assert.strictEqual( aResult.sWritten, "This project does not use Concord." );
});

// @proves s-idlwf3
/* {#ut-sorngd} */ test( "the concord-migrate bin wrapper forwards process inputs and outputs", () => {
  const sSource = fs.readFileSync( path.join( sDirRepo,
    "modules/concord-core/bin/concord-migrate" ), "utf8" );
  const aCalls = [];
  let sOut = "";
  let sErr = "";
  const aProcess = {
    argv: [ "node", "bin/concord-migrate", "--split-parts" ],
    cwd: () => "/project-root",
    stdout: { write: ( s ) => { sOut += s; } },
    stderr: { write: ( s ) => { sErr += s; } },
    exitCode: null
  };

  vm.runInNewContext( sSource, {
    require: ( sPath ) => {
      assert.strictEqual( sPath, "../scripts/concord-migrate.js" );
      return { fzMain: ( ...vaArg ) => {
        aCalls.push( vaArg );
        vaArg[ 2 ]( "out\n" );
        vaArg[ 3 ]( "err\n" );
        return 7;
      }};
    },
    process: aProcess
  });

  assert.strictEqual( aCalls.length, 1 );
  assert.deepStrictEqual( Array.from( aCalls[ 0 ][ 0 ] ), [ "--split-parts" ] );
  assert.strictEqual( aCalls[ 0 ][ 1 ], "/project-root" );
  assert.strictEqual( sOut, "out\n" );
  assert.strictEqual( sErr, "err\n" );
  assert.strictEqual( aProcess.exitCode, 7 );
});
