const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sLineGate, fbHoldsGateLine } = require( "../scripts/concord-hook.js" );

// @spec modules/concord-core/specs/concord-hook.md
// @proves s-dzel4f
// @proves s-tk8tas
/* {#ut-nvzhx2} */ test( "sLineGate is the globally installed command", () => {
  expect( sLineGate ).toBe(
    "concord validate || exit 1"
  );
});

// @proves s-1ev5ab
/* {#ut-401zz1} */ test( "sLineGate executes the version-controlled gate with no flags", () => {
  const sDir = path.join( process.cwd(), "tmp", "hook-gate-line-" + process.pid );
  const sPathArgs = path.join( sDir, "args.txt" );
  fs.rmSync( sDir, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDir, "bin" ), { recursive: true });
  fs.mkdirSync( path.join( sDir, "global-bin" ), { recursive: true });
  fs.writeFileSync( path.join( sDir, "bin", "concord" ),
    "#!/bin/sh\nprintf 'local\\n' > \"$CONCORD_TEST_ARGS_FILE\"\n",
    { mode: 0o755 }
  );
  fs.writeFileSync( path.join( sDir, "global-bin", "concord" ),
    "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$CONCORD_TEST_ARGS_FILE\"\n",
    { mode: 0o755 }
  );
  try{
    const aRun = spawnSync( "bash", [ "-c", sLineGate ], {
      cwd: sDir,
      encoding: "utf8",
      env: { ...process.env,
        PATH: path.join( sDir, "global-bin" ) + path.delimiter + process.env.PATH,
        CONCORD_TEST_ARGS_FILE: sPathArgs }
    });
    expect( aRun.status ).toBe( 0 );
    expect( fs.readFileSync( sPathArgs, "utf8" )).toBe( "validate\n" );
  }
  finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});

// @proves s-z5huj1
/* {#ut-qh0ew2} */ test( "fbHoldsGateLine accepts only a whole line equal to the gate command", () => {
  expect( fbHoldsGateLine( `before\n${sLineGate}\nafter` )).toBe( true );
  expect( fbHoldsGateLine( `before${sLineGate}after` )).toBe( false );
  expect( fbHoldsGateLine( `${sLineGate} ` )).toBe( false );
  expect( fbHoldsGateLine( "another command\n" )).toBe( false );
  expect( fbHoldsGateLine( "" )).toBe( false );
});
