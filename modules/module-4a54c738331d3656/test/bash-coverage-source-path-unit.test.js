"use strict";

const fs = require( "fs" );
const path = require( "path" );
const fCreateBash = require( "../scripts/languages/bash.js" );
const fbBashSourcePath = fCreateBash.fbCoverageSourcePath;
const sDirTmp = path.join( __dirname, "../../../tmp" );

let sRoot;

beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-bash-source-" ));
});

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-k3nfhj
/* {#ut-ms56dc} */ test(
  "Bash source classification accepts extensions and executable Bash shebangs", () => {
  expect( fbBashSourcePath( "src/run.sh", sRoot )).toBe( true );
  expect( fbBashSourcePath( "src/run.bash", sRoot )).toBe( true );
  expect( fbBashSourcePath( "src/run.js", sRoot )).toBe( false );

  fs.writeFileSync(
    path.join( sRoot, "bash-tool" ), "#!/usr/bin/env bash\necho ok\n"
  );
  fs.chmodSync( path.join( sRoot, "bash-tool" ), 0o755 );
  expect( fbBashSourcePath( "bash-tool", sRoot )).toBe( true );

  fs.writeFileSync(
    path.join( sRoot, "shell-tool" ), "#!/bin/sh\necho ok\n"
  );
  fs.chmodSync( path.join( sRoot, "shell-tool" ), 0o755 );
  expect( fbBashSourcePath( "shell-tool", sRoot )).toBe( false );

  fs.writeFileSync(
    path.join( sRoot, "not-executable" ), "#!/bin/bash\necho ok\n"
  );
  fs.chmodSync( path.join( sRoot, "not-executable" ), 0o644 );
  expect( fbBashSourcePath( "not-executable", sRoot )).toBe( false );
  expect( fbBashSourcePath( "missing", sRoot )).toBe( false );
});
