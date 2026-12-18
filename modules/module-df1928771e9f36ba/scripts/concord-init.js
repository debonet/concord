"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fnReportHookRefusal } = require( "./concord-init-hook-refusal.js" );
const { faReaders, asLanguageName } = require( "../../module-4a54c738331d3656/scripts/languages" );
const { fcDefaultGuidanceUpdateForFiles } = require(
  "./concord-init-default-guidances.js"
);
const {
  faBashCoverageForProject, fbApplyBashCoverageForInit
} = require( "./concord-init-bash-coverage.js" );
const {
  vsBuildFiles, faPackageJson, fbInvokesConcord, faBuildUpdate
} = require( "./concord-init-build.js" );
const {
  fasAdoptionUpdate, fWriteAdoptionLine
} = require( "./concord-init-adoption.js" );
const {
  fvGuidanceDirectoriesForInit,
  faConfigSetupForInit,
  fApplyConfigSetupForInit
} = require( "./concord-init-settings.js" );

const sUsage = "usage: concord init\n";
const fStub = new Proxy({}, { get: () => () => ({}) });

const fbDirectory = ( sPath ) => {
  try{
    return fs.statSync( sPath ).isDirectory();
  }
  catch( xError ){
    return false;
  }
};

const fvsFilesUnder = ( sRoot, sRelative = "", vsIgnore = [] ) => {
  const sDirectory = path.join( sRoot, sRelative );
  return fs.readdirSync( sDirectory, { withFileTypes: true }).flatMap(( aEntry ) => {
    if( aEntry.isDirectory()){
      return vsIgnore.includes( aEntry.name ) ? []
        : fvsFilesUnder( sRoot, path.join( sRelative, aEntry.name ), vsIgnore );
    }
    return aEntry.isFile() ? [ path.join( sRelative, aEntry.name )] : [];
  });
};

const faDefaultGuidanceUpdate = fcDefaultGuidanceUpdateForFiles( fvsFilesUnder );

const faLanguagesForFiles = ( sRoot, vsPath ) => {
  const maReader = faReaders( fStub );
  const asLanguage = new Set();
  vsPath.forEach(( sPath ) => {
    const aReaderByExtension = Array.from( maReader.values()).find(( aReader ) => (
      aReader.vsExtension.some(( sExtension ) => sPath.endsWith( sExtension ))
    ));
    if( aReaderByExtension !== undefined ){
      asLanguage.add( aReaderByExtension.sName );
      return;
    }
    const sAbsolute = path.join( sRoot, sPath );
    let sFirstLine = "";
    try{
      sFirstLine = fs.readFileSync( sAbsolute, "utf8" ).split( "\n", 1 )[ 0 ];
    } catch( xError ){
      return;
    }
    const aReaderByContent = Array.from( maReader.values()).find(( aReader ) => (
      typeof aReader.fbCanReadPath === "function"
        && aReader.fbCanReadPath( sAbsolute, sFirstLine )
        && ( !aReader.fbRequiresExecutable
          || ( fs.statSync( sAbsolute ).mode & 0o111 ) !== 0 )
    ));
    if( aReaderByContent !== undefined ){
      asLanguage.add( aReaderByContent.sName );
    }
  });
  return asLanguage.size === 0 ? [ "javascript" ]
    : asLanguageName.filter(( sName ) => asLanguage.has( sName ));
};

const fsAdoptionLine = ( sPackageRoot ) => (
  `Read @${path.join( sPackageRoot, "AGENTS.md" )} before any other work; `
  + "this project uses Concord."
);

// @implements s-ualukl
// @implements s-d4se09
// @implements s-oezcv3
// @implements s-veo7z2
// @implements s-esozkg
// @implements s-j1atba
// @implements s-agm5l1
// @implements s-gss39b
// @implements s-78a219
// @implements s-1a27ed
// @implements s-00de8c
// @implements s-ab7cb4
// @implements s-5hdp8m
// @implements s-uimvpd
// #im-205932db
// @tested-by #it-do4s5n
// @tested-by #it-tqhmsh
// @tested-by #it-w6xef7
// @tested-by #it-xw59bo
// @tested-by #it-wm5zvq
// @tested-by #it-0vfnlv
// @tested-by #it-ydscje
// @tested-by #it-igfuna
// @tested-by #ut-aerydu
// @tested-by #ut-czmknp
// @tested-by #ut-byx88w
// @tested-by #ut-195ij6
// @tested-by #ut-m7y3qk
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const fExists = aDeps.existsSync || fs.existsSync;
  const fRead = aDeps.readFileSync || fs.readFileSync;
  const fWriteFile = aDeps.writeFileSync || fs.writeFileSync;
  const fMkdir = aDeps.mkdirSync || fs.mkdirSync;
  const fIsDirectory = aDeps.isDirectory || fbDirectory;
  const fListFiles = aDeps.listFiles || (( sRoot ) => fvsFilesUnder(
    sRoot, "", [ ".git", "node_modules", "tmp", "dist", "coverage" ]
  ));
  const fSpawn = aDeps.spawnSync || spawnSync;
  const sPackageRoot = aDeps.sPackageRoot || path.resolve( __dirname, "../../.." );
  const sRoot = path.resolve( sDirRoot );
  const sAgents = path.join( sRoot, "AGENTS.md" );
  const sConfig = path.join( sRoot, "concord.json" );
  const sPackage = path.join( sRoot, "package.json" );
  const sAdoption = fsAdoptionLine( sPackageRoot );
  if( vsArg.length !== 0 ){
    fWriteErr( sUsage );
    return 2;
  }
  try{
    if( !fs.statSync( sRoot ).isDirectory()){
      fWriteErr( "concord init: the working directory is not a project directory\n" );
      return 2;
    }
  } catch( xError ){
    fWriteErr( "concord init: the working directory is not a project directory\n" );
    return 2;
  }

  const vsChange = [];
  const vsProblem = [];
  const vsPathFile = fListFiles( sRoot );
  const sPackageText = fExists( sPackage ) ? fRead( sPackage, "utf8" ) : null;
  const aPackage = sPackageText === null ? null : faPackageJson( sPackageText );
  const aAdoption = fasAdoptionUpdate(
    fExists( sAgents ) ? fRead( sAgents, "utf8" ) : "", sAdoption
  );
  if( aAdoption.sProblem !== null ){
    vsProblem.push( "AGENTS.md has " + aAdoption.sProblem );
  }

  const aConfigSetup = faConfigSetupForInit({
    sRoot, sConfig, aPackage, vsPathFile, fExists, fRead, fIsDirectory,
    fLanguagesForFiles: faLanguagesForFiles
  });
  let aConfig = aConfigSetup.aConfig;
  let bConfigWrite = aConfigSetup.bConfigWrite;
  vsChange.push( ...aConfigSetup.vsChange );
  vsProblem.push( ...aConfigSetup.vsProblem );

  let aDefaultGuidances = {
    vaWrite: [], vsChange: [], vsProblem: [], bConfigWrite: false
  };
  if( aConfig !== null ){
    aDefaultGuidances = faDefaultGuidanceUpdate(
      sRoot, sPackageRoot, aConfig, fExists, fRead
    );
    vsChange.push( ...aDefaultGuidances.vsChange );
    vsProblem.push( ...aDefaultGuidances.vsProblem );
    bConfigWrite = bConfigWrite || aDefaultGuidances.bConfigWrite;
    const sIntentKey = Object.hasOwn( aConfig, "dirs_intents" )
      ? "dirs_intents" : "intent_directories";
    if( Array.isArray( aConfig[ sIntentKey ] )
      && aConfig[ sIntentKey ].includes( "intent" )
      && aConfigSetup.sIntentDirCreate === null
    ){
      const sIntentPath = path.join( sRoot, "intent" );
      if( !fExists( sIntentPath )){
        aConfigSetup.sIntentDirCreate = "intent";
        vsChange.push( "created intent/" );
      } else if( !fIsDirectory( sIntentPath )){
        vsProblem.push( "intent exists but is not a directory" );
      }
    }
  }

  const aBashCoverage = faBashCoverageForProject(
    sRoot, vsPathFile, aConfig, fRead
  );
  bConfigWrite = fbApplyBashCoverageForInit(
    aConfig, aBashCoverage, vsChange
  ) || bConfigWrite;

  // @implements s-s3xpz5
  // #im-71a80126
  // @tested-by #it-cib51b
  // @tested-by #it-nv8cyt
  // @tested-by #ut-sc9ct6
  const aBuild = ( aDeps.buildUpdate || faBuildUpdate )(
    sRoot, sPackageText, aPackage
  );
  vsChange.push( ...aBuild.vsChange );
  vsProblem.push( ...aBuild.vsProblem );
  if( !fExists( sAgents )){ vsChange.push( "created AGENTS.md adoption line" );}
  else if( aAdoption.bChanged ){ vsChange.push( "updated AGENTS.md adoption line" );}

  if( vsProblem.length > 0 ){
    fWriteErr( vsProblem.map(( s ) => "concord init: " + s ).join( "\n" ) + "\n" );
    return 1;
  }

  try{
    fApplyConfigSetupForInit(
      sRoot, sConfig, { ...aConfigSetup, aConfig, bConfigWrite },
      fMkdir, fWriteFile
    );
    if( aBuild.vaWrite.length > 0 ){
      aBuild.vaWrite.forEach(([ sPath, sText ]) => (
        fWriteFile( path.join( sRoot, sPath ), sText )
      ));
    }
    aDefaultGuidances.vaWrite.forEach(([ sPath, sText ]) => {
      const sAbsolute = path.join( sRoot, sPath );
      fMkdir( path.dirname( sAbsolute ), { recursive: true });
      fWriteFile( sAbsolute, sText );
    });
    fWriteAdoptionLine( aAdoption, sAgents, sAdoption, fExists, fWriteFile );
  } catch( xError ){
    fWriteErr( "concord init: unable to write setup files: " + xError.message + "\n" );
    return 1;
  }

  const sConcord = path.join( sPackageRoot, "bin", "concord" );
  // @implements s-6r8ua1
  // @implements s-q4m1x7
  // @implements s-vd8n2c
  // @tested-by #ut-46sokn
  // @tested-by #ut-ah3emt
  // @tested-by #ut-p38npv
  // #im-fd3ae1b3
  let aRemap;
  try{
    aRemap = fSpawn( process.execPath, [ sConcord, "remap" ], {
      cwd: sRoot, encoding: "utf8"
    });
  } catch( xError ){
    aRemap = { error: xError, stdout: "", stderr: "" };
  }
  if( aRemap.error !== undefined || aRemap.status !== 0 ){
    const sRemapOutput = [ aRemap.stdout, aRemap.stderr ]
      .filter( Boolean ).join( "" );
    const sFailure = aRemap.error !== undefined
      ? aRemap.error.message : "remap exited with status " + aRemap.status;
    fWriteErr( sRemapOutput
      + "concord init: unable to establish the integrity baseline: "
      + sFailure + "; hook installation was skipped.\n"
    );
    return 1;
  }

  if( aDeps.bSkipHookInstall ){
    fWrite( "Concord initialized in " + sRoot + "\n"
      + vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n"
      + "Hook installation was skipped. Run `concord concord-hook install` after the gate passes.\n"
    );
    return 0;
  }
  // @implements s-ael0sz
  // @implements s-c5mcfp
  // @tested-by #it-tqhmsh
  // @tested-by #it-zdrbid
  // @tested-by #it-gc5bsa
  // @tested-by #ut-v4p918
  // #im-5b37358f
  const aHook = fSpawn( process.execPath, [ sConcord, "concord-hook", "install" ], {
    cwd: sRoot, encoding: "utf8"
  });
  if( fnReportHookRefusal( aHook, sRoot, vsChange, fWrite ) !== 0 ){ return 1;}
  const sHookOutput = ( aHook.stdout || "" ).trim();
  fWrite( "Concord initialized in " + sRoot + "\n"
    + ( vsChange.length === 0 ? "  setup files already present\n"
      : vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n" )
    + ( sHookOutput === "" ? "" : "  " + sHookOutput + "\n" )
  );
  return 0;
};

module.exports = {
  fzMain, vsBuildFiles, faBashCoverageForProject,
  fbApplyBashCoverageForInit,
  faDefaultGuidanceUpdate, fbInvokesConcord, faBuildUpdate,
  fnReportHookRefusal
};
