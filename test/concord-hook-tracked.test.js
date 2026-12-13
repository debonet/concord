"use strict";

const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );

const sDirRoot = path.join( __dirname, ".." );
const sDirTmp = path.join( sDirRoot, "tmp" );
const sPathHook = path.join( sDirRoot, ".githooks", "pre-commit" );

// @proves s-p6zait
/* {#ut-1k0kud} */ test( "Git refuses a commit when its configured hook exits nonzero", () => {
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sDirSandbox = fs.mkdtempSync(
    path.join( sDirTmp, "concord-hook-commit-unit-" )
  );
  const sDirHook = path.join( sDirSandbox, ".githooks" );
  const sDirBin = path.join( sDirSandbox, "bin" );
  fs.mkdirSync( sDirHook );
  fs.mkdirSync( sDirBin );
  fs.mkdirSync( path.join( sDirSandbox, "scripts" ));
  fs.copyFileSync( sPathHook, path.join( sDirHook, "pre-commit" ));
  fs.chmodSync( path.join( sDirHook, "pre-commit" ), 0o755 );
  fs.writeFileSync( path.join( sDirSandbox, "scripts", "spec-map.js" ), "" );
  const sPathLog = path.join( sDirSandbox, "gate.log" );
  fs.writeFileSync( path.join( sDirBin, "concord" ),
    "#!/bin/sh\nprintf '%s\\n' \"$*\" >> \"$GATE_LOG\"\nexit 2\n",
    { mode: 0o755 }
  );
  const fGit = ( vaArg ) => spawnSync( "git", vaArg, {
    cwd: sDirSandbox,
    encoding: "utf8",
    env: { ...process.env, GATE_LOG: sPathLog,
      PATH: sDirBin + path.delimiter + process.env.PATH }
  });

  try{
    expect( fGit([ "init", "--quiet" ]).status ).toBe( 0 );
    expect( fGit([ "config", "user.name", "Concord Test" ]).status ).toBe( 0 );
    expect( fGit([ "config", "user.email", "concord-test@example.invalid" ])
      .status ).toBe( 0 );
    expect( fGit([ "config", "core.hooksPath", ".githooks" ]).status )
      .toBe( 0 );
    fs.writeFileSync( path.join( sDirSandbox, "change.txt" ), "change\n" );
    expect( fGit([ "add", "change.txt" ]).status ).toBe( 0 );
    const aCommit = fGit([ "commit", "-m", "must be refused" ]);

    expect( aCommit.status ).not.toBe( 0 );
    expect( fs.readFileSync( sPathLog, "utf8" )).toBe( "validate\n" );
  }
  finally{
    fs.rmSync( sDirSandbox, { recursive: true, force: true });
  }
});

// @proves s-v1vaew
/* {#ut-4u2qfk} */ test( "the hook exits nonzero when validation fails", () => {
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sDirSandbox = fs.mkdtempSync(
    path.join( sDirTmp, "concord-hook-artifact-" )
  );
  const sDirBin = path.join( sDirSandbox, "bin" );
  fs.mkdirSync( sDirBin );
  fs.writeFileSync( path.join( sDirBin, "concord" ), "#!/bin/sh\nexit 2\n", {
    mode: 0o755
  });

  const aRun = spawnSync( sPathHook, [], {
    cwd: sDirSandbox,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: sDirBin + path.delimiter + process.env.PATH
    }
  });

  expect( aRun.status ).toBe( 1 );
  fs.rmSync( sDirSandbox, { recursive: true, force: true });
});

// @proves s-xe1n21
/* {#ut-hqvhif} */ test( "the executable pre-commit hook is tracked in Git", () => {
  const aResult = spawnSync(
    "git", [ "ls-files", "--stage", "--", ".githooks/pre-commit" ],
    { cwd: sDirRoot, encoding: "utf8" }
  );

  expect( aResult.status ).toBe( 0 );
  expect( aResult.stdout ).toMatch(
    /^100755 [a-f0-9]+ 0\t\.githooks\/pre-commit\n$/
  );
});

// @proves s-8rml94
/* {#ut-hiufbu} */ test( "the gate line selects the checkout command and propagates its status", () => {
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sDirSandbox = fs.mkdtempSync(
    path.join( sDirTmp, "concord-gate-line-unit-" )
  );
  const sGateLine = fs.readFileSync( sPathHook, "utf8" ).split( "\n" )
    .find(( sLine ) => sLine.includes( "bin/concord validate" ));
  expect( sGateLine ).toBeDefined();
  const sPathLog = path.join( sDirSandbox, "gate.log" );
  const sDirLocalBin = path.join( sDirSandbox, "bin" );
  fs.mkdirSync( sDirLocalBin );
  fs.mkdirSync( path.join( sDirSandbox, "scripts" ));
  fs.writeFileSync( path.join( sDirSandbox, "scripts", "spec-map.js" ), "" );
  const sStub = "#!/bin/sh\nprintf '%s\\n' \"$*\" >> \"$GATE_LOG\"\n"
    + "exit \"${GATE_STATUS:-0}\"\n";
  fs.writeFileSync( path.join( sDirLocalBin, "concord" ), sStub, {
    mode: 0o755
  });

  try{
    const aLocal = spawnSync( "bash", [ "-c", sGateLine ], {
      cwd: sDirSandbox,
      encoding: "utf8",
      env: { ...process.env, GATE_LOG: sPathLog, GATE_STATUS: "1" }
    });
    expect( aLocal.status ).toBe( 1 );
    expect( fs.readFileSync( sPathLog, "utf8" )).toBe( "validate\n" );

    fs.rmSync( path.join( sDirSandbox, "bin" ), { recursive: true });
    fs.rmSync( path.join( sDirSandbox, "scripts" ), { recursive: true });
    const sDirPathBin = path.join( sDirSandbox, "path-bin" );
    fs.mkdirSync( sDirPathBin );
    fs.writeFileSync( path.join( sDirPathBin, "concord" ), sStub, {
      mode: 0o755
    });
    const aFallback = spawnSync( "bash", [ "-c", sGateLine ], {
      cwd: sDirSandbox,
      encoding: "utf8",
      env: { ...process.env, PATH: sDirPathBin + path.delimiter + process.env.PATH,
        GATE_LOG: sPathLog }
    });
    expect( aFallback.status ).toBe( 0 );
    expect( fs.readFileSync( sPathLog, "utf8" )).toBe( "validate\nvalidate\n" );
  }
  finally{
    fs.rmSync( sDirSandbox, { recursive: true, force: true });
  }
});
