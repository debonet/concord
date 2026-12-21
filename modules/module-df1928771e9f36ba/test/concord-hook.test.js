"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );

const { fWriteConcord, sPathConcord } = require( "../../../test/concord-fixture.js" );
const { Git, HookFile, fzMain, fzInstall, fsRefusalForInstall,
  fvsFailureForCheck, fzCheck, fsProgramGit, fWriteHookFile,
  sLineGate: sLineGateActual }
  = require( "../scripts/concord-hook.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sPathHookCommand = path.join( sDirRepo, "bin", "concord-hook" );
const sDirScratch = path.join( sDirRepo, "tmp", "concord-hook-" + process.pid );
const sDirProject = path.join( sDirScratch, "proj" );
const sDirGitBin = path.join( sDirScratch, "gitbin" );
const sPathGit = path.join( sDirGitBin, "git" );
const sPathGitOther = path.join( sDirGitBin, "other-git" );
const sPathGitState = path.join( sDirGitBin, "state.json" );
const sPathGitLog = path.join( sDirGitBin, "log.jsonl" );
const sPathHook = path.join( sDirProject, ".githooks", "pre-commit" );
const sLineGate = "if [ -x bin/concord ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi";
const sHookInstalled = "#!/usr/bin/env bash\n" + sLineGate + "\n";
const sDirGitCommon = "git-common";

const fsFakeGit = ( sName ) => [
  "#!" + process.execPath,
  "\"use strict\";",
  "const fs = require( \"fs\" );",
  "const vsArg = process.argv.slice( 2 );",
  "fs.appendFileSync( " + JSON.stringify( sPathGitLog ) + ", JSON.stringify({",
  "  sName: " + JSON.stringify( sName ) + ", vsArg, sCwd: process.cwd()",
  "}) + \"\\n\" );",
  "const sPathState = " + JSON.stringify( sPathGitState ) + ";",
  "const aState = fs.existsSync( sPathState )",
  "  ? JSON.parse( fs.readFileSync( sPathState, \"utf8\" )) : {};",
  "if( vsArg[ 0 ] === \"config\" && vsArg[ 1 ] === \"--get\" ){",
  "  if( aState.nHooksPathReadExit !== undefined ){",
  "    process.exit( aState.nHooksPathReadExit );",
  "  }",
  "  if( aState[ vsArg[ 2 ]] === undefined ){ process.exit( 1 );}",
  "  process.stdout.write( aState[ vsArg[ 2 ]] + \"\\n\" );",
  "  process.exit( 0 );",
  "}",
  "if( vsArg[ 0 ] === \"config\" && vsArg.length === 3 ){",
  "  aState[ vsArg[ 1 ]] = vsArg[ 2 ];",
  "  fs.writeFileSync( sPathState, JSON.stringify( aState ));",
  "  process.exit( 0 );",
  "}",
  "if( vsArg[ 0 ] === \"rev-parse\" && vsArg[ 1 ] === \"--git-common-dir\" ){",
  "  process.stdout.write( " + JSON.stringify( sDirGitCommon + "\n" ) + " );",
  "  process.exit( 0 );",
  "}",
  "process.exit( 129 );",
  ""
].join( "\n" );

const sSpecClean = "# A\n\n## API\n\n* {#s-hok001} A rule.\n";
const sTestProving = "// @proves s-hok001@0000000\ntest( \"a\", () => {} );\n";

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirProject, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const fSetup = ( aOption ) => {
  const aSet = { bGit: true, bRefusing: false, ...( aOption || {}) };
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirGitBin, { recursive: true });
  fs.writeFileSync( sPathGit, fsFakeGit( "git" ), { mode: 0o755 });
  fs.writeFileSync( sPathGitOther, fsFakeGit( "other-git" ), { mode: 0o755 });
  fs.writeFileSync( sPathGitLog, "" );
  if( aSet.sHooksPath !== undefined ){
    fs.writeFileSync( sPathGitState, JSON.stringify({
      "core.hooksPath": aSet.sHooksPath
    }));
  }
  if( aSet.nHooksPathReadExit !== undefined ){
    fs.writeFileSync( sPathGitState, JSON.stringify({
      nHooksPathReadExit: aSet.nHooksPathReadExit
    }));
  }
  fWriteConcord( sDirProject );
  fWriteFile( "specs/a.md", sSpecClean );
  if( aSet.bRefusing ){ fWriteFile( "test/t.test.js", sTestProving );}
  if( aSet.bGit ){ fs.mkdirSync( path.join( sDirProject, ".git" ));}
  if( aSet.sHookOld !== undefined ){
    fWriteFile( sDirGitCommon + "/hooks/pre-commit", aSet.sHookOld );
  }
  if( aSet.sHook !== undefined ){
    fWriteFile( ".githooks/pre-commit", aSet.sHook );
    fs.chmodSync( sPathHook, aSet.nMode === undefined ? 0o755 : aSet.nMode );
  }
  const aRemap = spawnSync( process.execPath, [ sPathConcord, "remap" ], {
    cwd: sDirProject, encoding: "utf8"
  });
  if( aRemap.status !== 0 ){
    throw new Error( "fixture remap failed: " + aRemap.stderr );
  }
  if( aSet.bRefusing ){
    fWriteFile( "specs/a.md", sSpecClean.replace( "A rule.", "A changed rule." ));
  }
};

const faRun = ( vsArg, aEnv ) => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain( vsArg, sDirProject,
    ( s ) => { sStdout += s; }, ( s ) => { sStderr += s; }, {
      CONCORD_GIT: sPathGit,
      fRunGate: () => ({ cExit: 0, sOut: "" }),
      ...( aEnv || {})
    }
  );
  return {
    cExit,
    sStdout,
    sStderr
  };
};

const fvaGitCall = () => fs.readFileSync( sPathGitLog, "utf8" )
  .split( "\n" ).filter( Boolean ).map(( sLine ) => JSON.parse( sLine ));

// @proves s-076271
/* {#ut-laus3y} */ test( "sLineGate selects the checkout's Concord or the installed command", () => {
  expect( sLineGateActual ).toBe(
    "if [ -x bin/concord ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi"
  );
});

// @proves s-clll13
/* {#ut-k2y9ut} */ test.each([
  [{}, "git"],
  [{ CONCORD_GIT: "" }, "git"],
  [{ CONCORD_GIT: 7 }, "git"],
  [{ CONCORD_GIT: "/tools/git" }, "/tools/git"]
])( "fsProgramGit selects the configured non-empty program", ( aEnv, sExpected ) => {
  expect( fsProgramGit( aEnv )).toBe( sExpected );
});

// @proves s-kkuoob
/* {#ut-9cd428} */ test( "Git.fsDirHooksDefault resolves the common hooks directory and reports lookup failure", () => {
  fSetup();
  const git = new Git( sDirProject, sPathGit );

  expect( git.fsDirHooksDefault()).toBe(
    path.resolve( sDirProject, sDirGitCommon, "hooks" )
  );
  expect( fvaGitCall()).toEqual([{
    sName: "git",
    vsArg: [ "rev-parse", "--git-common-dir" ],
    sCwd: sDirProject
  }]);

  const sPathFail = path.join( sDirGitBin, "git-fail-common-dir" );
  fs.writeFileSync( sPathFail, "#!/bin/sh\nexit 1\n", { mode: 0o755 });
  expect(() => new Git( sDirProject, sPathFail ).fsDirHooksDefault())
    .toThrow( "git could not name its directory" );
});

// @proves s-wor0b2
// @proves s-eo5i2p
/* {#ut-o26h4t} */ test( "fsRefusalForInstall detects an existing default hook or an unrecognized project hook", () => {
  fSetup({ sHookOld: "#!/bin/sh\nexit 0\n" });
  const git = new Git( sDirProject, sPathGit );
  const hook = new HookFile( sDirProject );

  expect( fsRefusalForInstall( git, hook )).toEqual({
    sHooksPath: null,
    sRefusal: "git-common/hooks/pre-commit exists, and setting core.hooksPath would stop it running"
  });

  fSetup({ sHook: "#!/bin/sh\nconcord --gate\n", sHooksPath: ".githooks" });
  expect( fsRefusalForInstall(
    new Git( sDirProject, sPathGit ), new HookFile( sDirProject )
  )).toEqual({
    sHooksPath: ".githooks",
    sRefusal: ".githooks/pre-commit exists and holds no gate line"
  });
});

// @proves s-nqgv3l
/* {#ut-ec48of} */ test( "install runs Concord validate as its default gate", () => {
  const fSpawnSync = jest.fn(() => ({ cExit: 1, status: 1, stdout: "gate output\n" }));
  jest.doMock( "child_process", () => ({ spawnSync: fSpawnSync }));
  let aHookModule;
  jest.isolateModules(() => {
    aHookModule = require( "../scripts/concord-hook.js" );
  });
  jest.dontMock( "child_process" );

  const aGit = {
    sDirRoot: sDirProject,
    fsHooksPath: () => ".githooks",
    fsDirHooksDefault: () => path.join( sDirProject, "missing-hooks" ),
    fSetHooksPath: jest.fn()
  };
  const aHook = {
    fbExists: () => true,
    fbHoldsGateLine: () => true,
    fbExecutable: () => true,
    fWrite: jest.fn(),
    fMakeExecutable: jest.fn()
  };
  let sOut = "";
  const cExit = aHookModule.fzInstall(
    aGit, aHook, ( s ) => { sOut += s; }, () => {}
  );

  expect( fSpawnSync ).toHaveBeenCalledWith(
    process.execPath,
    [ path.join( sDirRepo, "modules/module-df1928771e9f36ba/bin/concord" ), "validate" ],
    {
      cwd: sDirProject,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024
    }
  );
  expect( cExit ).toBe( 1 );
  expect( sOut ).toBe(
    "gate output\nconcord-hook: the hook was not installed: the gate refuses\n"
  );
  expect( aHook.fWrite ).not.toHaveBeenCalled();
  expect( aGit.fSetHooksPath ).not.toHaveBeenCalled();
});

const fsHooksPath = () => (
  fs.existsSync( sPathGitState )
    ? JSON.parse( fs.readFileSync( sPathGitState, "utf8" ))[ "core.hooksPath" ]
    : undefined
);

const fvsProjectFile = () => fs.readdirSync( sDirProject, { recursive: true })
  .map(( sPath ) => path.join( sDirProject, sPath ))
  .sort()
  .map(( sPath ) => {
    const aStat = fs.statSync( sPath );
    return sPath + " " + aStat.mode + "\n" + (
      aStat.isFile() ? fs.readFileSync( sPath, "utf8" ) : ""
    );
  });

const fvsLineErr = ( aRun ) => aRun.sStderr.split( "\n" ).filter( Boolean );

const fbSetsConfig = ( aCall ) => (
  aCall.vsArg[ 0 ] === "config" && aCall.vsArg[ 1 ] !== "--get"
);

afterAll(() => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
});

describe( "concord-hook — its forms", () => {
  // @proves s-5r1y67
  // @proves s-l366c3
  /* {#ut-93az7p} */ test.each([
    [[]],
    [[ "uninstall" ]],
    [[ "--help" ]],
    [[ "install", "now" ]],
    [[ "check", "--verbose" ]]
  ])( "%j acts on nothing, prints its usage line and exits 2", ( vsArg ) => {
    fSetup({ bRefusing: true });
    const vsBefore = fvsProjectFile();
    const aRun = faRun( vsArg );
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toMatch( /^usage: concord concord-hook install\|check\n$/ );
    expect( fvsProjectFile()).toEqual( vsBefore );
    expect( fvaGitCall()).toEqual([]);
  });

  // @proves s-r6m4c2
  /* {#ut-bhkuqb} */ test.each([ "missing", "malformed" ])(
    "fzMain reports a %s concord.json as exit 2", ( sConfigState ) => {
    fSetup();
    const sPathConfig = path.join( sDirProject, "concord.json" );
    if( sConfigState === "missing" ){
      fs.rmSync( sPathConfig );
    } else {
      fs.writeFileSync( sPathConfig, "{not json\n" );
    }
    let sStdout = "";
    let sStderr = "";
    const cExit = fzMain(
      [ "install" ], sDirProject,
      ( s ) => { sStdout += s; },
      ( s ) => { sStderr += s; },
      { CONCORD_GIT: sPathGit }
    );

    expect( cExit ).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toContain( "concord.json" );
    expect( fvaGitCall()).toEqual([]);
  });

  // @proves s-92u5vq
  // @proves s-6xvojl
  /* {#ut-l70i09} */ test( "fzMain runs install and check from the supplied project root", () => {
    fSetup();
    const fWrite = () => {};
    const fWriteErr = () => {};

    expect( fzMain(
      [ "install" ], sDirProject, fWrite, fWriteErr,
      { CONCORD_GIT: sPathGit,
        fRunGate: () => ({ cExit: 0, sOut: "" }) }
    )).toBe( 0 );
    expect( fvaGitCall().length ).toBeGreaterThan( 0 );
    fvaGitCall().forEach(( aCall ) => (
      expect( fs.realpathSync( aCall.sCwd ))
        .toBe( fs.realpathSync( sDirProject ))
    ));
    fs.writeFileSync( sPathGitLog, "" );

    expect( fzMain(
      [ "check" ], sDirProject, fWrite, fWriteErr,
      { CONCORD_GIT: sPathGit,
        fRunGate: () => ({ cExit: 0, sOut: "" }) }
    )).toBe( 0 );
    expect( fvaGitCall().length ).toBeGreaterThan( 0 );
    fvaGitCall().forEach(( aCall ) => (
      expect( fs.realpathSync( aCall.sCwd ))
        .toBe( fs.realpathSync( sDirProject ))
    ));
  });
});

// @proves s-skhvb3
/* {#ut-xd34mi} */ test.each([[ "install" ], [ "check" ]])(
  "fzMain invokes the selected Git program for %s operations",
  ( sForm ) => {
    fSetup( sForm === "check" ? {
      sHooksPath: ".githooks", sHook: sHookInstalled
    } : undefined );
    const cExit = fzMain(
      [ sForm ], sDirProject, jest.fn(), jest.fn(),
      { CONCORD_GIT: sPathGitOther,
        fRunGate: () => ({ cExit: 0, sOut: "" }) }
    );
    expect( cExit ).toBe( 0 );
    const vaCall = fvaGitCall();
    expect( vaCall.length ).toBeGreaterThan( 0 );
    expect( vaCall.every(( aCall ) => (
      aCall.sName === "other-git"
      && fs.realpathSync( aCall.sCwd ) === fs.realpathSync( sDirProject )
    ))).toBe( true );
    expect( vaCall.some(( aCall ) => (
      aCall.vsArg[ 0 ] === "config" && aCall.vsArg[ 1 ] === "--get"
    ))).toBe( true );
    expect( vaCall.some( fbSetsConfig )).toBe( sForm === "install" );
  }
);

// @proves s-l366c3
describe( "concord-hook — git failures", () => {
  /* {#ut-mil504} */ test( "a missing git program is reported as an install error", () => {
    fSetup();
    const aRun = faRun([ "install" ], {
      CONCORD_GIT: path.join( sDirGitBin, "missing-git" )
    });
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStderr ).toContain( "cannot run" );
  });

  /* {#ut-tdbrnt} */ test( "a failing git config command is reported as an install error", () => {
    fSetup();
    const sPathFailConfig = path.join( sDirGitBin, "git-fail-config" );
    fs.writeFileSync( sPathFailConfig, [
      "#!/bin/sh",
      "if [ \"$1\" = rev-parse ]; then echo git-common-dir; exit 0; fi",
      "exit 1",
      ""
    ].join( "\n" ), { mode: 0o755 });
    const aRun = faRun([ "install" ], { CONCORD_GIT: sPathFailConfig });
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStderr ).toContain( "git could not set core.hooksPath" );
  });

  /* {#ut-mt5fvg} */ test( "a failing git directory lookup is reported as an install error", () => {
    fSetup();
    const sPathFail = path.join( sDirGitBin, "git-fail" );
    fs.writeFileSync( sPathFail, "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    const aRun = faRun([ "install" ], { CONCORD_GIT: sPathFail });
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStderr ).toContain( "git could not name its directory" );
  });

});

// @proves s-6d5erl
describe( "concord-hook — the root of a work tree", () => {
  /* {#ut-0qn566} */ test.each([[ "install" ], [ "check" ]])(
    "%s where no .git entry is prints one line saying so and exits 2",
    ( sForm ) => {
      fSetup({ bGit: false });
      const vsBefore = fvsProjectFile();
      const aRun = faRun([ sForm ]);
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      expect( fvsLineErr( aRun )).toHaveLength( 1 );
      expect( aRun.sStderr ).toContain( "not the root of a git work tree" );
      expect( fvsProjectFile()).toEqual( vsBefore );
      expect( fvaGitCall()).toEqual([]);
    }
  );

  /* {#ut-rur0c0} */ test( "PAIRED: a .git file, as a linked work tree has, is a root", () => {
    fSetup({ bGit: false });
    fWriteFile( ".git", "gitdir: elsewhere\n" );
    expect( faRun([ "install" ]).cExit ).toBe( 0 );
  });
});

// @proves s-nqgv3l
// @proves s-34k0c2
/* {#ut-gnodv0} */ test( "install refusal reports the gate output without changing hook or git state", () => {
  const aGit = {
    sDirRoot: sDirProject,
    fsHooksPath: () => null,
    fsDirHooksDefault: () => path.join( sDirProject, ".git", "hooks" ),
    fSetHooksPath: jest.fn()
  };
  const aHook = {
    fbExists: () => false,
    fbHoldsGateLine: () => false,
    fWrite: jest.fn(),
    fMakeExecutable: jest.fn()
  };
  let sOut = "", sErr = "";
  const cExit = fzInstall(
    aGit, aHook, ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    () => ({ cExit: 1, sOut: "Gate: refused\n" })
  );
  expect( cExit ).toBe( 1 );
  expect( sOut ).toBe(
    "Gate: refused\nconcord-hook: the hook was not installed: the gate refuses\n"
  );
  expect( sErr ).toBe( "" );
  expect( aHook.fWrite ).not.toHaveBeenCalled();
  expect( aHook.fMakeExecutable ).not.toHaveBeenCalled();
  expect( aGit.fSetHooksPath ).not.toHaveBeenCalled();
});

// @proves s-64wie3
// @proves s-rporjp
// @proves s-f79qxz
/* {#ut-3t3gq1} */ test( "install rejects a different core.hooksPath before running the gate", () => {
  const aGit = {
    sDirRoot: sDirProject,
    fsHooksPath: () => "other-hooks",
    fsDirHooksDefault: jest.fn(),
    fSetHooksPath: jest.fn()
  };
  const aHook = {
    fbExists: () => false,
    fbHoldsGateLine: () => false,
    fWrite: jest.fn(),
    fMakeExecutable: jest.fn()
  };
  let sOut = "", sErr = "";
  const fRunGate = jest.fn(() => ({ cExit: 0, sOut: "" }));
  const cExit = fzInstall(
    aGit, aHook, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, fRunGate
  );
  expect( cExit ).toBe( 2 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toContain( "core.hooksPath is set to other-hooks" );
  expect( fRunGate ).not.toHaveBeenCalled();
  expect( aGit.fsDirHooksDefault ).not.toHaveBeenCalled();
  expect( aGit.fSetHooksPath ).not.toHaveBeenCalled();
  expect( aHook.fWrite ).not.toHaveBeenCalled();
});

// @proves s-s3rnov
/* {#ut-lhh6lm} */ test( "fzInstall reports the existing default hook on stderr before running the gate", () => {
  fSetup({ sHookOld: "#!/bin/sh\nexit 0\n" });
  const git = new Git( sDirProject, sPathGit );
  const hook = new HookFile( sDirProject );
  const fWrite = jest.fn();
  const fWriteErr = jest.fn();
  const fRunGate = jest.fn(() => ({ cExit: 0, sOut: "" }));

  expect( fzInstall( git, hook, fWrite, fWriteErr, fRunGate )).toBe( 2 );
  expect( fWrite ).not.toHaveBeenCalled();
  expect( fWriteErr ).toHaveBeenCalledWith(
    "concord-hook: git-common/hooks/pre-commit exists, and setting core.hooksPath would stop it running\n"
  );
  expect( fRunGate ).not.toHaveBeenCalled();
});

// @proves s-o7pmn6
/* {#ut-6x9t5c} */ test( "install reports the hook and setting changes after the gate passes", () => {
  const aGit = {
    sDirRoot: sDirProject,
    fsHooksPath: () => null,
    fsDirHooksDefault: () => path.join( sDirProject, "missing-hooks" ),
    fSetHooksPath: jest.fn()
  };
  const aHook = {
    fbExists: () => false,
    fbHoldsGateLine: () => false,
    fbExecutable: () => false,
    fWrite: jest.fn(),
    fMakeExecutable: jest.fn()
  };
  let sOut = "", sErr = "";
  const fRunGate = jest.fn(() => ({ cExit: 0, sOut: "" }));
  const cExit = fzInstall(
    aGit, aHook, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, fRunGate
  );
  expect( cExit ).toBe( 0 );
  expect( fRunGate ).toHaveBeenCalledWith( sDirProject );
  expect( aHook.fWrite ).toHaveBeenCalledTimes( 1 );
  expect( aGit.fSetHooksPath ).toHaveBeenCalledTimes( 1 );
  expect( sOut ).toBe(
    "wrote .githooks/pre-commit\nset core.hooksPath .githooks\n"
  );
  expect( sErr ).toBe( "" );
});

// @proves s-o7pmn6
/* {#ut-wstmtz} */ test( "install reports already installed when it has no changes to make", () => {
  const aGit = {
    sDirRoot: sDirProject,
    fsHooksPath: () => ".githooks",
    fsDirHooksDefault: () => path.join( sDirProject, "missing-hooks" ),
    fSetHooksPath: jest.fn()
  };
  const aHook = {
    fbExists: () => true,
    fbHoldsGateLine: () => true,
    fbExecutable: () => true,
    fWrite: jest.fn(),
    fMakeExecutable: jest.fn()
  };
  let sOut = "", sErr = "";
  const cExit = fzInstall(
    aGit, aHook, ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    () => ({ cExit: 0, sOut: "" })
  );
  expect( cExit ).toBe( 0 );
  expect( sOut ).toBe( "already installed\n" );
  expect( sErr ).toBe( "" );
  expect( aHook.fWrite ).not.toHaveBeenCalled();
  expect( aHook.fMakeExecutable ).not.toHaveBeenCalled();
  expect( aGit.fSetHooksPath ).not.toHaveBeenCalled();
});

// @proves s-7fg356
/* {#ut-q8kczd} */ test( "concord-hook — install stages and commits nothing: git is only asked "
  + "to read or set settings", () => {
  fSetup();
  expect( faRun([ "install" ]).cExit ).toBe( 0 );
  const vaCall = fvaGitCall();
  expect( vaCall.length ).toBeGreaterThan( 0 );
  vaCall.forEach(( aCall ) => (
    expect([ "config", "rev-parse" ]).toContain( aCall.vsArg[ 0 ])
  ));
});

// @proves s-6665sv
// @proves s-wgkldv
/* {#ut-dsjs5u} */ test( "check failure helper reports every failing condition in order", () => {
  const git = ( sHooksPath ) => ({ fsHooksPath: () => sHooksPath });
  const hook = ( bExists, bExecutable, bGateLine ) => ({
    fbExists: () => bExists,
    fbExecutable: () => bExecutable,
    fbHoldsGateLine: () => bGateLine
  });

  expect( fvsFailureForCheck( git( ".githooks" ), hook( true, true, true )))
    .toEqual([]);
  expect( fvsFailureForCheck( git( null ), hook( false, false, false )))
    .toEqual([
      "core.hooksPath is not set, not .githooks",
      ".githooks/pre-commit is missing"
    ]);
  expect( fvsFailureForCheck( git( "other-hooks" ), hook( true, false, false )))
    .toEqual([
      "core.hooksPath is set to other-hooks, not .githooks",
      ".githooks/pre-commit is not executable",
      ".githooks/pre-commit holds no gate line"
    ]);
});

// @proves s-wkkgpn
// @proves s-6665sv
// @proves s-wgkldv
/* {#ut-oc958k} */ test( "fzCheck reports installed or every failure without mutating settings or running the gate", () => {
  const vsOut = [];
  const vsErr = [];
  const fWrite = ( s ) => vsOut.push( s );
  const fWriteErr = ( s ) => vsErr.push( s );
  const git = { fsHooksPath: jest.fn( () => ".githooks" ) };
  const hook = {
    fbExists: jest.fn( () => true ),
    fbExecutable: jest.fn( () => true ),
    fbHoldsGateLine: jest.fn( () => true )
  };

  expect( fzCheck( git, hook, fWrite, fWriteErr )).toBe( 0 );
  expect( vsOut ).toEqual([ "installed\n" ]);
  expect( vsErr ).toEqual([]);
  expect( git.fsHooksPath ).toHaveBeenCalledTimes( 1 );
  expect( hook.fbExists ).toHaveBeenCalledTimes( 1 );
  expect( hook.fbExecutable ).toHaveBeenCalledTimes( 1 );
  expect( hook.fbHoldsGateLine ).toHaveBeenCalledTimes( 1 );

  vsOut.length = 0;
  vsErr.length = 0;
  git.fsHooksPath.mockReturnValue( "other-hooks" );
  hook.fbExecutable.mockReturnValue( false );
  hook.fbHoldsGateLine.mockReturnValue( false );
  expect( fzCheck( git, hook, fWrite, fWriteErr )).toBe( 1 );
  expect( vsOut ).toEqual([]);
  expect( vsErr ).toEqual([
    "concord-hook: core.hooksPath is set to other-hooks, not .githooks\n"
      + "concord-hook: .githooks/pre-commit is not executable\n"
      + "concord-hook: .githooks/pre-commit holds no gate line\n"
  ]);
  expect( git.fsHooksPath ).toHaveBeenCalledTimes( 2 );
  expect( hook.fbExists ).toHaveBeenCalledTimes( 2 );
  expect( hook.fbExecutable ).toHaveBeenCalledTimes( 2 );
  expect( hook.fbHoldsGateLine ).toHaveBeenCalledTimes( 2 );

  vsOut.length = 0;
  vsErr.length = 0;
  git.fsHooksPath.mockReturnValue( null );
  hook.fbExists.mockReturnValue( false );
  expect( fzCheck( git, hook, fWrite, fWriteErr )).toBe( 1 );
  expect( vsOut ).toEqual([]);
  expect( vsErr ).toEqual([
    "concord-hook: core.hooksPath is not set, not .githooks\n"
      + "concord-hook: .githooks/pre-commit is missing\n"
  ]);
  expect( git.fsHooksPath ).toHaveBeenCalledTimes( 3 );
  expect( hook.fbExists ).toHaveBeenCalledTimes( 3 );
  expect( hook.fbExecutable ).toHaveBeenCalledTimes( 2 );
  expect( hook.fbHoldsGateLine ).toHaveBeenCalledTimes( 2 );
});

// @proves s-hukhp1
// @proves s-4ont40
/* {#ut-nrcpra} */ test( "fWriteHookFile writes the specified two-line hook", () => {
  const sDirWriter = path.join( sDirScratch, "hook-text-only" );
  const sPathWriterHook = path.join( sDirWriter, ".githooks", "pre-commit" );
  fs.rmSync( sDirWriter, { recursive: true, force: true });

  fWriteHookFile( sPathWriterHook );

  const sActual = fs.readFileSync( sPathWriterHook, "utf8" );
  expect( sActual ).toBe( sHookInstalled );
  expect( sActual.split( "\n" )).toEqual([
    "#!/usr/bin/env bash", sLineGate, ""
  ]);
  expect( fs.statSync( sPathWriterHook ).mode & 0o777 ).toBe( 0o755 );
});
