"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );

const sPathConcord = path.join( __dirname, "../bin/concord" );
const sDirHooks = ".githooks";
const sPathHookRel = sDirHooks + "/pre-commit";
const sKeyHooksPath = "core.hooksPath";
const sUsage = "usage: concord concord-hook install|check\n";
const asForm = new Set([ "install", "check" ]);

const fbExecutable = ( nMode ) => ( nMode & 0o111 ) !== 0;

class Git {
  constructor( sDirRoot, sProgram ){
    this.sDirRoot = sDirRoot;
    this.sProgram = sProgram;
  }

  // @implements s-kkuoob
  // @tested-by #ut-yuvie8
  // #im-8d4b7532
  faRun( vsArg ){
    const aResult = spawnSync( this.sProgram, vsArg, {
      cwd: this.sDirRoot, encoding: "utf8"
    });
    if( aResult.error !== undefined ){
      throw new Error( "cannot run " + this.sProgram + ": "
        + aResult.error.message );
    }
    return { cExit: aResult.status, sOut: aResult.stdout.trim() };
  }

  // @implements s-25zex1
  // #im-89325b67
  // @tested-by #it-tn3ckf
  // @tested-by #ut-9lsket
  fsHooksPath(){
    const aRun = this.faRun([ "config", "--get", sKeyHooksPath ]);
    if( aRun.cExit === 0 ){
      return aRun.sOut;
    }
    if( aRun.cExit === 1 ){
      return null;
    }
    const xErr = new Error( sKeyHooksPath + " could not be read" );
    xErr.cExit = 1;
    throw xErr;
  }

  // @implements s-zv69x7
  // #im-217e8a78
  // @tested-by #ut-kzyr6z
  fSetHooksPath(){
    const aRun = this.faRun([ "config", sKeyHooksPath, sDirHooks ]);
    if( aRun.cExit !== 0 ){
      throw new Error( "git could not set " + sKeyHooksPath );
    }
  }

  // @implements s-kkuoob
  // #im-bfbbeee3
  // @tested-by #ut-9cd428
  fsDirHooksDefault(){
    const aRun = this.faRun([ "rev-parse", "--git-common-dir" ]);
    if( aRun.cExit !== 0 ){
      throw new Error( "git could not name its directory" );
    }
    return path.resolve( this.sDirRoot, aRun.sOut, "hooks" );
  }
}

class HookFile {
  // @implements s-x1o2mo
  // #im-6138cc3d
  // @tested-by #ut-ailore
  constructor( sDirRoot ){
    this.sPath = path.join( sDirRoot, sDirHooks, "pre-commit" );
  }

  fbExists(){
    return fs.existsSync( this.sPath );
  }

  fbExecutable(){
    return fbExecutable( fs.statSync( this.sPath ).mode );
  }

  fbHoldsGateLine(){
    return fbHoldsGateLine( fs.readFileSync( this.sPath, "utf8" ));
  }

  fWrite(){
    fWriteHookFile( this.sPath );
  }

  fMakeExecutable(){
    fs.chmodSync( this.sPath, nModeHook );
  }
}

// @implements s-wor0b2
// @implements s-eo5i2p
// @tested-by #it-mm5oaq
// @tested-by #it-6rxddi
// @tested-by #ut-o26h4t
// #im-4f3c63e7
const fsRefusalForInstall = ( git, hook ) => {
  const sHooksPath = git.fsHooksPath();
  if( sHooksPath !== null && sHooksPath !== sDirHooks ){
    return {
      sHooksPath,
      sRefusal: sKeyHooksPath + " is set to " + sHooksPath + ", not " + sDirHooks
    };
  }
  const sPathOld = path.join( git.fsDirHooksDefault(), "pre-commit" );
  if( sHooksPath === null && fs.existsSync( sPathOld )){
    return {
      sHooksPath,
      sRefusal: path.relative( git.sDirRoot, sPathOld )
        + " exists, and setting " + sKeyHooksPath + " would stop it running"
    };
  }
  if( hook.fbExists() && !hook.fbHoldsGateLine()){
    return { sHooksPath, sRefusal: sPathHookRel + " exists and holds no gate line" };
  }
  return { sHooksPath, sRefusal: null };
};

// @implements s-nqgv3l
// @tested-by #ut-ec48of
// #im-5059ee49
const faGate = ( sDirRoot ) => {
  const aResult = spawnSync(
    process.execPath, [ sPathConcord, "validate" ], {
    cwd: sDirRoot, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
    }
  );
  return { cExit: aResult.status, sOut: aResult.stdout || "" };
};

// @implements s-mw4xb6
// @implements s-bir5ui
// @implements s-20ftne
// @implements s-zv69x7
// @tested-by #ut-78z9pt
// #im-a0653e4a
const fvsChangeForInstall = ( git, hook, sHooksPath ) => {
  const vsChange = [];
  if( !hook.fbExists()){
    hook.fWrite();
    vsChange.push( "wrote " + sPathHookRel );
  }
  else if( !hook.fbExecutable()){
    hook.fMakeExecutable();
    vsChange.push( "made " + sPathHookRel + " executable" );
  }
  if( sHooksPath !== sDirHooks ){
    git.fSetHooksPath();
    vsChange.push( "set " + sKeyHooksPath + " " + sDirHooks );
  }
  return vsChange;
};

// @implements s-z5huj1
// #im-906cdc48
// @tested-by #ut-qh0ew2
function fbHoldsGateLine( sText ){
  return sText.split( "\n" ).includes( sLineGate );
}

// @implements s-f79qxz
// @implements s-nqgv3l
// @implements s-o7pmn6
// @implements s-7fg356
// @implements s-64wie3
// @implements s-rporjp
// @implements s-34k0c2
// @implements s-s3rnov
// #im-befb8760
// @tested-by #it-mm5oaq
// @tested-by #it-sxdwl4
// @tested-by #ut-q8kczd
// @tested-by #ut-gnodv0
// @tested-by #it-6rxddi
// @tested-by #ut-3t3gq1
// @tested-by #ut-6x9t5c
// @tested-by #ut-wstmtz
// @tested-by #ut-lhh6lm
const fzInstall = ( git, hook, fWrite, fWriteErr, fRunGate = faGate ) => {
  const aInstall = fsRefusalForInstall( git, hook );
  if( aInstall.sRefusal !== null ){
    fWriteErr( "concord-hook: " + aInstall.sRefusal + "\n" );
    return 2;
  }
  const aGate = fRunGate( git.sDirRoot );
  if( aGate.cExit !== 0 ){
    fWrite( aGate.sOut
      + "concord-hook: the hook was not installed: the gate refuses\n" );
    return 1;
  }
  const vsChange = fvsChangeForInstall( git, hook, aInstall.sHooksPath );
  fWrite(( vsChange.length === 0 ? [ "already installed" ] : vsChange )
    .join( "\n" ) + "\n" );
  return 0;
};

// @implements s-6665sv
// @implements s-wgkldv
// #im-d8a7666a
// @tested-by #it-5d5ogj
// @tested-by #it-ei8wki
// @tested-by #ut-dsjs5u
const fvsFailureForCheck = ( git, hook ) => {
  const sHooksPath = git.fsHooksPath();
  const vsFailure = sHooksPath === sDirHooks
    ? []
    : [ sKeyHooksPath + " is " + ( sHooksPath === null
      ? "not set"
      : "set to " + sHooksPath ) + ", not " + sDirHooks ];
  if( !hook.fbExists()){
    return vsFailure.concat([ sPathHookRel + " is missing" ]);
  }
  return vsFailure
    .concat( hook.fbExecutable() ? [] : [ sPathHookRel + " is not executable" ])
    .concat( hook.fbHoldsGateLine()
      ? []
      : [ sPathHookRel + " holds no gate line" ]);
};

// @implements s-wkkgpn
// @implements s-6665sv
// @implements s-wgkldv
// #im-7bda5e46
// @tested-by #it-5d5ogj
// @tested-by #it-ei8wki
// @tested-by #ut-oc958k
const fzCheck = ( git, hook, fWrite, fWriteErr ) => {
  const vsFailure = fvsFailureForCheck( git, hook );
  if( vsFailure.length === 0 ){
    fWrite( "installed\n" );
    return 0;
  }
  fWriteErr( vsFailure.map(( s ) => "concord-hook: " + s + "\n" ).join( "" ));
  return 1;
};

// @implements s-6d5erl
// #im-7a4ce8f9
// @tested-by #ut-0qn566
// @tested-by #ut-rur0c0
const fsProblemForRoot = ( sDirRoot ) => {
  if( !fs.existsSync( path.join( sDirRoot, ".git" ))){
    return "the working directory is not the root of a git work tree";
  }
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  return aRead.sProblem;
};

// @implements s-clll13
// @tested-by #it-q7wgpc
// @tested-by #it-q6tyv2
// @tested-by #ut-k2y9ut
// #im-1ab61478
const fsProgramGit = ( aEnv ) => (
  typeof aEnv.CONCORD_GIT === "string" && aEnv.CONCORD_GIT !== ""
    ? aEnv.CONCORD_GIT
    : "git"
);

// @implements s-5r1y67
// @implements s-l366c3
// @implements s-92u5vq
// @implements s-6xvojl
// #im-ea2c734e
// @tested-by #ut-93az7p
// @tested-by #it-bnmlug
// @tested-by #ut-mil504
// @tested-by #ut-tdbrnt
// @tested-by #ut-mt5fvg
// @tested-by #it-q7wgpc
// @tested-by #it-q6tyv2
// @tested-by #it-9q53wo
// @tested-by #ut-l70i09
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aEnv ) => {
  if( vsArg.length !== 1 || !asForm.has( vsArg[ 0 ])){
    fWriteErr( sUsage );
    return 2;
  }
  const sProblem = fsProblemForRoot( sDirRoot );
  // @implements s-r6m4c2
  // @tested-by #ut-bhkuqb
  // #im-44817567
  if( sProblem !== null ){
    fWriteErr( "concord-hook: " + sProblem + "\n" );
    return 2;
  }
  // @implements s-skhvb3
  // #im-0cddcee1
  // @tested-by #ut-xd34mi
  const git = new Git( sDirRoot, fsProgramGit( aEnv ));
  const hook = new HookFile( sDirRoot );
  const fRunGate = typeof aEnv?.fRunGate === "function"
    ? aEnv.fRunGate : undefined;
  try{
    return vsArg[ 0 ] === "install"
      ? fzInstall( git, hook, fWrite, fWriteErr, fRunGate )
      : fzCheck( git, hook, fWrite, fWriteErr );
  }
  catch( xErr ){
    fWriteErr( "concord-hook: " + xErr.message + "\n" );
    return xErr.cExit === undefined ? 2 : xErr.cExit;
  }
};

// @implements s-hukhp1
// @implements s-4ont40
// #im-db52bb25
// @tested-by #it-qm4zms
// @tested-by #ut-nrcpra
function fWriteHookFile( sPath ){
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sHookText, { mode: nModeHook });
  fs.chmodSync( sPath, nModeHook );
}

// @implements s-076271
// @implements s-1ev5ab
// #im-c8dd1968
// @tested-by #ut-laus3y
// @tested-by #ut-nvzhx2
// @tested-by #ut-401zz1
const sLineGate = "if [ -x bin/concord ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi";
const sHookText = "#!/usr/bin/env bash\n" + sLineGate + "\n";
const nModeHook = 0o755;

module.exports = {
  fzMain, sLineGate, fsProgramGit, Git, HookFile, fvsChangeForInstall, fzInstall,
  fsRefusalForInstall,
  fvsFailureForCheck, fzCheck,
  fWriteHookFile, fbHoldsGateLine
};
