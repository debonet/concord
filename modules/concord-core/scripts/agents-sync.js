"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const {
  sFileRecord,
  fsSha,
  fbRecordWell,
  fxJsonParsed,
  fbHandEdited,
  fbUnchanged,
  fsRecordText,
  fvaWrite,
  faRecordsFor
} = require( "./agents-sync-records.js" );
const {
  AgentDir,
  faAgentDirs,
  fsFailedWrite,
  fcEnsureTargetDirectories
} = require( "./agents-sync-target-directory.js" );

// @implements s-z7h1uz
// #im-1212d7bc
// @tested-by #it-n2ykcy
// @tested-by #ut-91u513
const sDirRolesOwn = path.join( __dirname, "../../../roles" );
const sExtText = ".md";
const sExtClaude = ".claude-frontmatter";
const sExtCodex = ".codex-frontmatter";
// @implements s-n7q049
// @tested-by #it-06im1x
// @tested-by #it-iza0gx
// @tested-by #ut-bgnk3y
// #im-731dadbc
const acArgForFlag = { "--dir": 1, "--roles": 1, "--force": 0 };
const sUsage = (
  "usage: concord agents-sync [--dir <path>] [--roles <path>] [--force]\n"
);

// @implements s-xszaj3
// #im-c9c563e8
// @tested-by #it-06im1x
// @tested-by #it-iza0gx
// @tested-by #ut-2qxw8v
const faArgsParsed = ( vsArg, aOption ) => {
  if( vsArg.length === 0 ){ return aOption;}
  const sFlag = vsArg[ 0 ];
  if( !Object.hasOwn( acArgForFlag, sFlag ) || Object.hasOwn( aOption, sFlag )){
    return null;
  }
  const cArg = acArgForFlag[ sFlag ];
  if( vsArg.length <= cArg ){ return null;}
  return faArgsParsed( vsArg.slice( 1 + cArg ), {
    ...aOption, [ sFlag ]: cArg === 0 ? true : vsArg[ 1 ]
  });
};

// @implements s-z7h1uz
// #im-d91283e5
// @tested-by #it-n2ykcy
// @tested-by #ut-q70vzt
const fvsStemForExt = ( vsName, sExt ) => vsName
  .filter(( sName ) => sName.endsWith( sExt ) && sName.length > sExt.length )
  .map(( sName ) => sName.slice( 0, -sExt.length ));

const fvsUnpaired = ( vsFrom, vsTo, sExtFrom, sExtTo ) => vsFrom
  .filter(( sRole ) => !vsTo.includes( sRole ))
  .map(( sRole ) => sRole + sExtFrom + " has no " + sRole + sExtTo );

const fbDirectory = ( sPath ) => (
  fs.existsSync( sPath ) && fs.statSync( sPath ).isDirectory()
);

// @implements s-z7h1uz
// #im-b84fb6f1
// @tested-by #it-n2ykcy
// @tested-by #ut-vhu50p
// @tested-by #ut-ps9us0
const faRolesFor = ( sDirRoles ) => {
  if( !fbDirectory( sDirRoles )){
    return { sProblem: "roles directory " + sDirRoles + " does not exist" };
  }
  const vsName = fs.readdirSync( sDirRoles );
  const vsText = fvsStemForExt( vsName, sExtText );
  const vsClaude = fvsStemForExt( vsName, sExtClaude );
  const vsCodex = fvsStemForExt( vsName, sExtCodex );
  const vsUnpaired = fvsUnpaired( vsText, vsClaude, sExtText, sExtClaude )
    .concat( fvsUnpaired( vsClaude, vsText, sExtClaude, sExtText ))
    .concat( fvsUnpaired( vsText, vsCodex, sExtText, sExtCodex ))
    .concat( fvsUnpaired( vsCodex, vsText, sExtCodex, sExtText ));
  if( vsUnpaired.length > 0 ){
    return {
      sProblem: "roles directory " + sDirRoles + ": " + vsUnpaired.join( "; " )
    };
  }
  if( vsText.length === 0 ){
    return { sProblem: "roles directory " + sDirRoles + " holds no role" };
  }
  return { vsRole: vsText.slice().sort(), sProblem: null };
};

// @implements s-ab1xqm
// #im-9822caf9
// @tested-by #ut-qajb64
const fsCodexToml = ( sMetadata, yText ) => Buffer.from(
  sMetadata + "developer_instructions = "
    + JSON.stringify( yText.toString( "utf8" )) + "\n",
  "utf8"
);

// @implements s-jlo94e
// @implements s-ab1xqm
// @tested-by #it-tpv6r7
// @tested-by #it-giku3m
// @tested-by #ut-j1vxsj
// #im-75267736
const faPlansForRole = ( sDirRoles, sRole, agentDirClaude, agentDirCodex ) => {
  const yText = fs.readFileSync( path.join( sDirRoles, sRole + sExtText ));
  const yClaude = fyClaudeAgent(
    fs.readFileSync( path.join( sDirRoles, sRole + sExtClaude )), yText
  );
  const yCodexMeta = fs.readFileSync(
    path.join( sDirRoles, sRole + sExtCodex ), "utf8"
  );
  const yCodex = fsCodexToml( yCodexMeta, yText );
  return [
    {
      sRole, sFormat: "claude", sName: sRole + ".md", yAgent: yClaude,
      yOld: agentDirClaude.fyRead( sRole + ".md" ), agentDir: agentDirClaude
    },
    {
      sRole, sFormat: "codex", sName: sRole + ".toml", yAgent: yCodex,
      yOld: agentDirCodex.fyRead( sRole + ".toml" ), agentDir: agentDirCodex
    }
  ];
};

// @implements s-jlo94e
// @tested-by #ut-qcvasa
// #im-c919c8ac
const fyClaudeAgent = ( yFrontmatter, yText ) => Buffer.concat([
  yFrontmatter, yText
]);

// @implements s-jmhct4
// #im-06402c0e
// @tested-by #ut-3btwwb
// @tested-by #ut-lixi7l
// @tested-by #it-giku3m
const fsLine = ( aPlan ) => (
  ( fbUnchanged( aPlan ) ? "unchanged " : "wrote " )
  + aPlan.agentDir.fsShown( aPlan.sName )
);

const fvsRefusal = ( vaPlan, aRecordRead, agentDir ) => {
  // @implements s-5xizba
  // #im-6fd6152e
  // @tested-by #ut-d1w275
  if( !aRecordRead.bWell ){
    return [
      "record file " + agentDir.fsShown( sFileRecord )
      + " is not one JSON object of SHA-256 hashes"
    ];
  }
  // @implements s-h1qxdb
  // #im-1f1e36bb
  // @tested-by #it-qanf9y
  // @tested-by #it-h6cy45
  // @tested-by #it-cajq6j
  // @tested-by #it-f635ti
  // @tested-by #ut-guj9tt
  return vaPlan
    .filter(( aPlan ) => fbHandEdited( aPlan, aRecordRead.aRecord ))
    .map(( aPlan ) => (
      aPlan.agentDir.fsShown( aPlan.sName ) + " was edited since it was generated;"
      + " --force overwrites it"
    ));
};

// @implements s-jmhct4
// #im-c2d53a1f
// @tested-by #it-giku3m
// @tested-by #ut-y6pv0j
const faPlansForRoles = ( vsRole, fPlansForRole ) => (
  vsRole.flatMap( fPlansForRole )
);

// @implements s-jmhct4
// @tested-by #it-ogmzhj
// @tested-by #it-1nka1f
// @tested-by #it-huayzc
// @tested-by #it-8u3rxt
// @tested-by #it-e8ifzd
// @tested-by #it-yuzquw
// @tested-by #it-giku3m
// @tested-by #it-5b3khj
// @tested-by #ut-dzgwr5
// #im-b990f2ee
const fsOutputForPlans = ( vaPlan ) => (
  vaPlan.map(( aPlan ) => fsLine( aPlan ) + "\n" ).join( "" )
);

// @implements s-i062i7
// @implements s-4gru26
// @implements s-slivpi
// @implements s-i1uuvg
// @implements s-tgbh92
// @implements s-d9mhcc
// @implements s-yuqwk3
// @tested-by #it-8u3rxt
// @tested-by #it-4hbwox
// @tested-by #it-huayzc
// @tested-by #it-e8ifzd
// @tested-by #it-2654fn
// @tested-by #it-fol0x3
// @tested-by #it-hbwj0v
// @tested-by #it-7emidj
// @tested-by #it-28vbwq
// @tested-by #it-nkuxld
// @tested-by #it-fdle6e
// @tested-by #it-phybnr
// @tested-by #it-nkuxld
// @tested-by #ut-i96rpa
// @tested-by #ut-rxqgly
// @tested-by #ut-f6nxah
// @tested-by #ut-8t2lb6
// @tested-by #ut-1ukmz2
// @tested-by #ut-8fwt1p
// #im-2bd17f9c
const fcApplyWritePlans = ( vaRecord, fWriteErr ) => {
  const vaWriteByDir = vaRecord.map(( a ) => ({
    agentDir: a.agentDir,
    vaWrite: fvaWrite( a.vaPlan, a.aRead.aRecord, a.yOld )
  }));
  for( const a of vaWriteByDir ){
    const sNameFailed = a.agentDir.fsNameFailed(
      a.vaWrite.filter(( aWrite ) => aWrite.sName !== sFileRecord )
    );
    if( sNameFailed !== null ){
      fWriteErr( fsFailedWrite( a.agentDir, sNameFailed ));
      return 3;
    }
  }
  for( const a of vaWriteByDir ){
    const sNameFailed = a.agentDir.fsNameFailed(
      a.vaWrite.filter(( aWrite ) => aWrite.sName === sFileRecord )
    );
    if( sNameFailed !== null ){
      fWriteErr( fsFailedWrite( a.agentDir, sNameFailed ));
      return 3;
    }
  }
  for( const a of vaWriteByDir ){
    for( const aWrite of a.vaWrite.filter(( aWrite ) => (
      aWrite.sName !== sFileRecord
    ))){
      if( !a.agentDir.fbWritten( aWrite.sName, aWrite.y )){
        fWriteErr( fsFailedWrite( a.agentDir, aWrite.sName ));
        return 3;
      }
    }
  }
  for( const a of vaWriteByDir ){
    for( const aWrite of a.vaWrite.filter(( aWrite ) => (
      aWrite.sName === sFileRecord
    ))){
      if( !a.agentDir.fbWritten( aWrite.sName, aWrite.y )){
        fWriteErr( fsFailedWrite( a.agentDir, aWrite.sName ));
        return 3;
      }
    }
  }
  return 0;
};

// @implements s-z5679r
// @implements s-xszaj3
// @implements s-048ffy
// @implements s-dvkjf9
// @implements s-pite2d
// @implements s-s3gn1s
// @implements s-h1qxdb
// @tested-by #it-06im1x
// @tested-by #it-iza0gx
// @tested-by #it-scczi1
// @tested-by #it-07wsa0
// @tested-by #it-qanf9y
// @tested-by #it-f635ti
// @tested-by #it-loonnd
// @tested-by #it-u3w8b9
// @tested-by #ut-7egb8e
// @tested-by #ut-lg6c8h
// @tested-by #ut-d8560h
// @tested-by #ut-8siwyn
// @tested-by #ut-ntlx43
// @tested-by #ut-shfvrw
// #im-3f8b3f56
const faPrepareSync = ( vsArg, sDirWork, fWriteErr, aEnv ) => {
  const aOption = faArgsParsed( vsArg, {});
  if( aOption === null ){
    fWriteErr( sUsage );
    return { cExit: 2 };
  }
  const sDirRoles = path.resolve(
    sDirWork, aOption[ "--roles" ] || sDirRolesOwn
  );
  const sHome = ( aEnv && aEnv.HOME ) || os.homedir();
  const agentDirClaude = new AgentDir(
    aOption[ "--dir" ] || path.join( sHome, ".claude", "agents" ), sDirWork
  );
  const sCodexHome = ( aEnv && aEnv.CODEX_HOME )
    || path.join( sHome, ".codex" );
  const agentDirCodex = new AgentDir(
    aOption[ "--dir" ] || path.join( sCodexHome, "agents" ), sDirWork
  );
  const vaAgentDir = faAgentDirs( agentDirClaude, agentDirCodex );
  const aRoles = faRolesFor( sDirRoles );
  const cRoleProblem = fcRoleProblem( aRoles, fWriteErr );
  if( cRoleProblem !== null ){ return { cExit: cRoleProblem };}
  const vaPlan = faPlansForRoles( aRoles.vsRole, ( sRole ) => (
    faPlansForRole( sDirRoles, sRole, agentDirClaude, agentDirCodex )
  ));
  const vaRecord = faRecordsFor( vaAgentDir, vaPlan );
  const vsRefusal = aOption[ "--force" ] ? [] : vaRecord.flatMap(( a ) => (
    fvsRefusal( a.vaPlan, a.aRead, a.agentDir )
  ));
  if( vsRefusal.length > 0 ){
    fWriteErr( vsRefusal.map(( s ) => "agents-sync: " + s + "\n" ).join( "" ));
    return { cExit: 2 };
  }
  return { cExit: 0, vaPlan, vaRecord };
};

// @implements s-ylnri9
// @implements s-8e60a5
// @implements s-0woned
// @tested-by #ut-2hptmd
// @tested-by #it-5b3khj
// @tested-by #ut-2yekue
// #im-15f70ccd
const fzMain = ( vsArg, sDirWork, fWrite, fWriteErr, aEnv ) => {
  const aPrepared = faPrepareSync( vsArg, sDirWork, fWriteErr, aEnv );
  if( aPrepared.cExit !== 0 ){ return aPrepared.cExit; }
  const { vaPlan, vaRecord } = aPrepared;
  const cDirResult = fcEnsureTargetDirectories( vaRecord, fWriteErr );
  if( cDirResult !== 0 ){ return cDirResult;}
  const cWriteResult = fcApplyWritePlans( vaRecord, fWriteErr );
  if( cWriteResult !== 0 ){ return cWriteResult; }
  fWrite( fsOutputForPlans( vaPlan ));
  return 0;
};

module.exports = {
  sDirRolesOwn, sExtText, sExtClaude, sExtCodex,
  acArgForFlag, faArgsParsed, fvsStemForExt, fvsUnpaired, fbDirectory,
  faRolesFor, fbRecordWell, fxJsonParsed, AgentDir, fsCodexToml, faPlansForRole,
  faPlansForRoles, faPrepareSync, fcApplyWritePlans, fsOutputForPlans,
  fyClaudeAgent,
  fbHandEdited, fbUnchanged, faAgentDirs, faRecordsFor,
  fsRecordText, fsLine, fvaWrite, fcRoleProblem,
  fsFailedWrite, fvsRefusal, fsSha, fcEnsureTargetDirectories, fzMain
};

// @implements s-npmw3x
// @implements s-048ffy
// #im-f9651b76
// @tested-by #it-loonnd
// @tested-by #it-u3w8b9
// @tested-by #ut-naob6z
function fcRoleProblem( aRoles, fWriteErr ){
  if( aRoles.sProblem === null ){ return null; }
  fWriteErr( "agents-sync: " + aRoles.sProblem + "\n" );
  return 2;
}
