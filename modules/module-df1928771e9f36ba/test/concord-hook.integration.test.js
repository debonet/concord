"use strict";

const {
  fs, path, spawnSync, fWriteConcord, sPathConcord,
  Git, HookFile, fzMain, fzInstall,
  fsProgramGit,
  sDirRepo, sPathHookCommand, sDirScratch, sDirProject,
  sDirGitBin, sPathGit, sPathGitOther, sPathHook, sHookInstalled, sLineGate,
  fSetup, faRun, fvaGitCall, fsHooksPath, fvsProjectFile, fvsLineErr,
  fbSetsConfig, fCleanup, vtRefused, vtCheckFailing
} = require( "../../../test/concord-hook-test-support.js" );

afterAll( fCleanup );

const faRunPassingGate = ( vsArg, aEnv = {}) => {
  let sStdout = "", sStderr = "";
  const sPathBefore = process.env.PATH;
  if( typeof aEnv.PATH === "string" ){ process.env.PATH = aEnv.PATH; }
  let cExit;
  try{
    cExit = fzMain(
      vsArg, sDirProject,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; },
      { CONCORD_GIT: sPathGit, ...aEnv,
        fRunGate: () => ({ cExit: 0, sOut: "" }) }
    );
  }
  finally{ process.env.PATH = sPathBefore; }
  return { cExit, sStdout, sStderr };
};

// @proves s-92u5vq
// @proves s-6xvojl
/* {#it-bnmlug} */ test( "PAIRED: install and check each act on the project whose root is "
  + "the working directory", () => {
  fSetup();
  expect( faRunPassingGate([ "install" ]).cExit ).toBe( 0 );
  expect( fs.readFileSync( sPathHook, "utf8" )).toBe( sHookInstalled );
  expect( faRun([ "check" ])).toEqual({
    cExit: 0, sStdout: "installed\n", sStderr: ""
  });
  fvaGitCall().forEach(( aCall ) => (
    expect( fs.realpathSync( aCall.sCwd ))
      .toBe( fs.realpathSync( sDirProject ))
  ));
});

// @proves s-clll13
// @proves s-skhvb3
describe( "concord-hook — which git it runs", () => {
  /* {#it-q7wgpc} */ test( "the program CONCORD_GIT names, and through it alone it reads and "
    + "changes git settings", () => {
    fSetup();
    const aRun = faRunPassingGate([ "install" ], { CONCORD_GIT: sPathGitOther });
    expect( aRun.cExit ).toBe( 0 );
    const vaCall = fvaGitCall();
    expect( vaCall.length ).toBeGreaterThan( 0 );
    vaCall.forEach(( aCall ) => expect( aCall.sName ).toBe( "other-git" ));
    expect( vaCall.some( fbSetsConfig )).toBe( true );
    expect( fsHooksPath()).toBe( ".githooks" );
    expect( fs.readdirSync( path.join( sDirProject, ".git" )))
      .toEqual([ "concord" ]);
  });

  /* {#it-q6tyv2} */ test( "PAIRED: an empty CONCORD_GIT selects `git` from the PATH", () => {
    expect( fsProgramGit({ CONCORD_GIT: "" })).toBe( "git" );
  });
});

// @proves s-92u5vq
// @proves s-skhvb3
/* {#it-9q53wo} */ test( "fzMain routes install and check Git operations through CONCORD_GIT", () => {
  fSetup();
  const fWrite = jest.fn();
  const fWriteErr = jest.fn();

  expect( fzMain(
    [ "install" ], sDirProject, fWrite, fWriteErr,
    { CONCORD_GIT: sPathGitOther,
      fRunGate: () => ({ cExit: 0, sOut: "" }) }
  )).toBe( 0 );
  expect( fzMain(
    [ "check" ], sDirProject, fWrite, fWriteErr,
    { CONCORD_GIT: sPathGitOther }
  )).toBe( 0 );
  expect( fvaGitCall().length ).toBeGreaterThan( 0 );
  fvaGitCall().forEach(( aCall ) => {
    expect( aCall.sName ).toBe( "other-git" );
    expect( fs.realpathSync( aCall.sCwd )).toBe( fs.realpathSync( sDirProject ));
  });
});

// @proves s-25zex1
/* {#it-tn3ckf} */ test.each([[ "install" ], [ "check" ]])(
  "%s fails closed when Git cannot read core.hooksPath for a reason other "
    + "than it being unset",
  ( sForm ) => {
    fSetup({ nHooksPathReadExit: 2, bRefusing: true });
    const vsBefore = fvsProjectFile();
    const aRun = faRun([ sForm ]);
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sStdout ).toBe( "" );
    expect( fvsLineErr( aRun )).toEqual([
      expect.stringContaining( "core.hooksPath could not be read" )
    ]);
    expect( fvsProjectFile()).toEqual( vsBefore );
    expect( fsHooksPath()).toBe( undefined );
    expect( fvaGitCall().filter( fbSetsConfig )).toEqual([]);
  }
);

// @proves s-mw4xb6
// @proves s-zv69x7
// @proves s-hukhp1
// @proves s-4ont40
/* {#it-hkz2ga} */ test( "writes the two-line hook with mode 0755, sets core.hooksPath, "
  + "prints one line per change and exits 0", () => {
  fSetup();
  const aRun = faRunPassingGate([ "install" ]);
  expect( aRun ).toEqual({
    cExit: 0,
    sStdout: "wrote .githooks/pre-commit\nset core.hooksPath .githooks\n",
    sStderr: ""
  });
  expect( fs.readFileSync( sPathHook, "utf8" )).toBe( sHookInstalled );
  expect( fs.statSync( sPathHook ).mode & 0o777 ).toBe( 0o755 );
  expect( fsHooksPath()).toBe( ".githooks" );
});

// @proves s-o7pmn6
/* {#it-ufjvp7} */ test( "PAIRED: run again, it changes nothing and prints `already "
  + "installed`", () => {
  fSetup();
  faRunPassingGate([ "install" ]);
  const vsBefore = fvsProjectFile();
  const cSet = fvaGitCall().filter( fbSetsConfig ).length;
  expect( faRunPassingGate([ "install" ])).toEqual({
    cExit: 0, sStdout: "already installed\n", sStderr: ""
  });
  expect( fvsProjectFile()).toEqual( vsBefore );
  expect( fvaGitCall().filter( fbSetsConfig )).toHaveLength( cSet );
});

// @proves s-bir5ui
// @proves s-o7pmn6
describe( "concord-hook — install beside an existing hook holding a gate "
  + "line", () => {
  const sHookOwn = "#!/bin/sh\necho checking\n" + sLineGate + "\necho done\n";

  // @proves s-20ftne
  /* {#it-dg68e0} */ test( "leaves its text, makes it executable, and sets core.hooksPath",
    () => {
      fSetup({ sHook: sHookOwn, nMode: 0o644 });
      expect( faRunPassingGate([ "install" ])).toEqual({
        cExit: 0,
        sStdout: "made .githooks/pre-commit executable\n"
          + "set core.hooksPath .githooks\n",
        sStderr: ""
      });
      expect( fs.readFileSync( sPathHook, "utf8" )).toBe( sHookOwn );
      expect( fs.statSync( sPathHook ).mode & 0o777 ).toBe( 0o755 );
    });

  /* {#it-l5oje2} */ test( "PAIRED: executable and with core.hooksPath set, it is already "
    + "installed", () => {
    fSetup({ sHook: sHookOwn, sHooksPath: ".githooks" });
    expect( faRunPassingGate([ "install" ])).toEqual({
      cExit: 0, sStdout: "already installed\n", sStderr: ""
    });
    expect( fs.readFileSync( sPathHook, "utf8" )).toBe( sHookOwn );
  });
});

// @proves s-64wie3
// @proves s-rporjp
// @proves s-wor0b2
// @proves s-f79qxz
// @proves s-eo5i2p
// @proves s-s3rnov
/* {#it-mm5oaq} */ test.each( vtRefused )( "%s: one line naming it, nothing written, no "
  + "setting changed, the gate not run, exit 2", (
  sWhat, aOption, sNamed
) => {
  fSetup({ ...aOption, bRefusing: true });
  const vsBefore = fvsProjectFile();
  const sHooksPathBefore = fsHooksPath();
  const aRun = faRun([ "install" ]);
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStdout ).toBe( "" );
  expect( fvsLineErr( aRun )).toHaveLength( 1 );
  expect( aRun.sStderr ).toContain( sNamed );
  expect( fvsProjectFile()).toEqual( vsBefore );
  expect( fsHooksPath()).toBe( sHooksPathBefore );
  expect( fvaGitCall().filter( fbSetsConfig )).toEqual([]);
});

// @proves s-nqgv3l
// @proves s-34k0c2
/* {#it-sxdwl4} */ test( "prints the gate's output and one line saying the hook was not "
  + "installed, writes nothing, sets nothing, exits 1", () => {
  fSetup({ bRefusing: true });
  const aGate = spawnSync( process.execPath, [
    path.join( sDirRepo, "bin", "concord" ), "validate"
  ], {
    cwd: sDirProject, encoding: "utf8"
  });
  expect( aGate.status ).toBe( 1 );
  const vsBefore = fvsProjectFile();
  const aRun = faRun([ "install" ]);
  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sStdout.startsWith( aGate.stdout )).toBe( true );
  const vsAfter = aRun.sStdout.slice( aGate.stdout.length )
    .split( "\n" ).filter( Boolean );
  expect( vsAfter ).toHaveLength( 1 );
  expect( vsAfter[ 0 ]).toContain( "not installed" );
  expect( fvsProjectFile()).toEqual( vsBefore );
  expect( fs.existsSync( path.join( sDirProject, ".githooks" )))
    .toBe( false );
  expect( fsHooksPath()).toBe( undefined );
});

// @proves s-wor0b2
// @proves s-eo5i2p
// @proves s-s3rnov
/* {#it-6rxddi} */ test.each([
  [ "an existing default pre-commit hook", {
    sHookOld: "#!/bin/sh\nexit 0\n"
  }, "git-common/hooks/pre-commit exists, and setting core.hooksPath would stop it running" ],
  [ "an existing .githooks file without the gate", {
    sHook: "#!/bin/sh\nconcord --gate\n"
  }, ".githooks/pre-commit exists and holds no gate line" ]
])( "install refuses to replace %s without changing project state", (
  sCase, aOption, sRefusal
) => {
  fSetup( aOption );
  const git = new Git( sDirProject, sPathGit );
  const hook = new HookFile( sDirProject );
  const vsBefore = fvsProjectFile();
  let sOut = "", sErr = "";
  const fRunGate = jest.fn(() => ({ cExit: 0, sOut: "" }));

  const cExit = fzInstall(
    git, hook, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, fRunGate
  );

  expect( cExit ).toBe( 2 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toBe( "concord-hook: " + sRefusal + "\n" );
  expect( fRunGate ).not.toHaveBeenCalled();
  expect( fvsProjectFile()).toEqual( vsBefore );
  expect( fvaGitCall().filter( fbSetsConfig )).toEqual([]);
});

// @proves s-wkkgpn
// @proves s-6665sv
// @proves s-wgkldv
describe( "concord-hook — check", () => {
  /* {#it-5d5ogj} */ test( "prints `installed` and exits 0 when installed, writing nothing, "
    + "setting nothing and not running the gate", () => {
    fSetup({ sHook: sHookInstalled, sHooksPath: ".githooks", bRefusing: true });
    const vsBefore = fvsProjectFile();
    expect( faRun([ "check" ])).toEqual({
      cExit: 0, sStdout: "installed\n", sStderr: ""
    });
    expect( fvsProjectFile()).toEqual( vsBefore );
    expect( fvaGitCall().filter( fbSetsConfig )).toEqual([]);
  });

  /* {#it-ei8wki} */ test.each( vtCheckFailing )( "PAIRED: %s prints one stderr line per "
    + "failing condition and exits 1", ( sWhat, aOption, vsNeedle ) => {
    fSetup( aOption );
    const vsBefore = fvsProjectFile();
    const aRun = faRun([ "check" ]);
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sStdout ).toBe( "" );
    const vsLine = fvsLineErr( aRun );
    expect( vsLine ).toHaveLength( vsNeedle.length );
    vsNeedle.forEach(( sNeedle, n ) => (
      expect( vsLine[ n ]).toContain( sNeedle )
    ));
    expect( fvsProjectFile()).toEqual( vsBefore );
    expect( fvaGitCall().filter( fbSetsConfig )).toEqual([]);
  });
});

// @proves s-p6zait
// @proves s-1ev5ab
/* {#it-plp5ib} */ test( "git runs the installed hook and honors its exit status", () => {
  const sDirActualProject = path.join( sDirScratch, "actual-project" );
  const sDirConcordBin = path.join( sDirScratch, "concordbin" );
  const sPathConcordStub = path.join( sDirConcordBin, "concord" );
  const sPathGateLog = path.join( sDirScratch, "gate.log" );
  const sEnvPath = sDirConcordBin + path.delimiter + process.env.PATH;
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirConcordBin, { recursive: true });
  fWriteConcord( sDirActualProject );
  const aRemap = spawnSync( process.execPath, [ sPathConcord, "remap" ], {
    cwd: sDirActualProject, encoding: "utf8"
  });
  expect( aRemap.status ).toBe( 0 );
  fs.writeFileSync( sPathConcordStub,
    "#!/bin/sh\nprintf '%s\\n' \"$*\" >> \"$CONCORD_GATE_LOG\"\n"
      + "exit \"${CONCORD_GATE_STATUS:-0}\"\n",
    { mode: 0o755 }
  );
  const aInit = spawnSync( "git", [ "init", "--quiet" ], {
    cwd: sDirActualProject, encoding: "utf8", env: { ...process.env,
      PATH: sEnvPath }
  });
  expect( aInit.status ).toBe( 0 );
  const aName = spawnSync( "git", [ "config", "user.name", "Concord Test" ], {
    cwd: sDirActualProject, encoding: "utf8", env: { ...process.env,
      PATH: sEnvPath }
  });
  const aEmail = spawnSync( "git", [ "config", "user.email",
    "concord-test@example.invalid" ], {
    cwd: sDirActualProject, encoding: "utf8", env: { ...process.env,
      PATH: sEnvPath }
  });
  let sInstallOut = "", sInstallErr = "";
  const cInstall = fzMain(
    [ "install" ], sDirActualProject,
    ( sText ) => { sInstallOut += sText; },
    ( sText ) => { sInstallErr += sText; },
    { CONCORD_GIT: "git", fRunGate: () => ({ cExit: 0, sOut: "" }) }
  );
  expect([ aName.status, aEmail.status, cInstall ]).toEqual([ 0, 0, 0 ]);
  expect( sInstallOut ).toContain( "wrote .githooks/pre-commit" );
  expect( sInstallErr ).toBe( "" );
  expect( fs.readFileSync(
    path.join( sDirActualProject, ".githooks", "pre-commit" ), "utf8"
  )).toBe( sHookInstalled );
  fs.writeFileSync( path.join( sDirActualProject, "change.txt" ), "change\n" );
  const aAdd = spawnSync( "git", [ "add", "change.txt" ], {
    cwd: sDirActualProject, encoding: "utf8", env: { ...process.env,
      PATH: sEnvPath }
  });
  expect( aAdd.status ).toBe( 0 );
  const aRefusedCommit = spawnSync( "git", [ "commit", "-m", "refused" ], {
    cwd: sDirActualProject,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: sEnvPath,
      CONCORD_GATE_LOG: sPathGateLog,
      CONCORD_GATE_STATUS: "1"
    }
  });
  expect( aRefusedCommit.status ).not.toBe( 0 );
  expect( fs.readFileSync( sPathGateLog, "utf8" )).toBe( "validate\n" );
  const aAllowedCommit = spawnSync( "git", [ "commit", "-m", "allowed" ], {
    cwd: sDirActualProject,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: sEnvPath,
      CONCORD_GATE_LOG: sPathGateLog,
      CONCORD_GATE_STATUS: "0"
    }
  });
  expect( aAllowedCommit.status ).toBe( 0 );
  expect( fs.readFileSync( sPathGateLog, "utf8" )).toBe(
    "validate\nvalidate\n"
  );
});

// @proves s-hukhp1
// @proves s-4ont40
/* {#it-qm4zms} */ test( "HookFile writes the exact hook text and executable mode", () => {
  const sDirWriter = path.join( sDirScratch, "hook-writer" );
  const sPathWriterHook = path.join( sDirWriter, ".githooks", "pre-commit" );
  fs.rmSync( sDirWriter, { recursive: true, force: true });
  const hook = new HookFile( sDirWriter );

  hook.fWrite();
  expect( fs.readFileSync( sPathWriterHook, "utf8" )).toBe( sHookInstalled );
  expect( fs.statSync( sPathWriterHook ).mode & 0o777 ).toBe( 0o755 );

  fs.chmodSync( sPathWriterHook, 0o644 );
  hook.fMakeExecutable();
  expect( fs.statSync( sPathWriterHook ).mode & 0o777 ).toBe( 0o755 );
});
