const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sLineGate, fbHoldsGateLine } = require( "../scripts/concord-hook.js" );

// @spec specs/concord-hook.md
// @proves s-r09bcv
/* {#ut-nvzhx2} */ test( "sLineGate is the complete checkout-or-installed command", () => {
  expect( sLineGate ).toBe(
    "if [ -x bin/concord ] && [ -f scripts/spec-map.js ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi"
  );
});

// @proves s-1ev5ab
/* {#ut-401zz1} */ test( "sLineGate executes the version-controlled gate with no flags", () => {
  const sDir = path.join( process.cwd(), "tmp", "hook-gate-line-" + process.pid );
  const sPathArgs = path.join( sDir, "args.txt" );
  fs.rmSync( sDir, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDir, "bin" ), { recursive: true });
  fs.mkdirSync( path.join( sDir, "scripts" ), { recursive: true });
  fs.writeFileSync( path.join( sDir, "scripts", "spec-map.js" ), "" );
  fs.writeFileSync( path.join( sDir, "bin", "concord" ),
    "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$CONCORD_TEST_ARGS_FILE\"\n",
    { mode: 0o755 }
  );
  try{
    const aRun = spawnSync( "bash", [ "-c", sLineGate ], {
      cwd: sDir,
      encoding: "utf8",
      env: { ...process.env, CONCORD_TEST_ARGS_FILE: sPathArgs }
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
