"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faReaders, asLanguageName } = require( "./languages" );
const fCreateBash = require( "./languages/bash.js" );

const vsBuildFiles = [ "Makefile", "makefile", "GNUmakefile" ];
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

const fvsDirSegments = ( sPath ) => {
  const vsPart = sPath.split( "/" );
  const vsDir = vsPart.slice( 0, -1 ).map(( sPart, n ) => (
    vsPart.slice( 0, n + 1 ).join( "/" )
  ));
  return vsDir.length === 0 ? [ "." ] : vsDir;
};

const freDirectoryPattern = ( sPattern ) => new RegExp(
  "^" + sPattern.split( "*" ).map(( sPart ) => sPart.replace(
    /[.+?^${}()|[\]\\]/g, "\\$&"
  )).join( "[^/]+" ) + "$"
);

// @implements s-6uzdfj@49a9212
// @implements s-1hu0gu@8e8e717
// @implements s-k92rq5@7f90f12
// @implements s-pczzx1@8b2b161
// @implements s-rrvq5v@7fc8f6e
// @implements s-cvu1f1@e98180f
// @tested-by #t-do4s5n
// @tested-by #t-5pi631
// @tested-by #t-ofpd7p
// @tested-by #t-4w0tci
const faDefaultMotiveUpdate = (
  sRoot, sPackageRoot, aConfig, fExists, fRead
) => {
  const sDirectory = path.join( "intent", "concord-defaults" );
  const sPackagedDirectory = path.join( sPackageRoot, sDirectory );
  if( !fExists( sPackagedDirectory )){
    return { vaWrite: [], vsChange: [], vsProblem: [], bConfigWrite: false };
  }

  const bCanonical = Object.hasOwn( aConfig, "intent_directories" );
  const bLegacy = Object.hasOwn( aConfig, "dirs_intents" );
  const vsProblem = [];
  const vsChange = [];
  let bConfigWrite = false;
  if( bCanonical && bLegacy ){
    vsProblem.push(
      "concord.json has both intent_directories and dirs_intents"
    );
  }
  else{
    const sKey = bLegacy ? "dirs_intents" : "intent_directories";
    if( aConfig[ sKey ] === undefined ){
      aConfig[ sKey ] = [];
    }
    if( !Array.isArray( aConfig[ sKey ] )){
      vsProblem.push( "concord.json " + sKey + " must be an array" );
    }
    else if( !aConfig[ sKey ].includes( "intent" )){
      aConfig[ sKey ].push( "intent" );
      bConfigWrite = true;
      vsChange.push( "added intent/ to " + sKey );
    }
  }

  const vaWrite = [];
  let vsPackaged;
  try{
    vsPackaged = fvsFilesUnder( sPackageRoot, sDirectory )
      .filter(( sPath ) => sPath.endsWith( ".md" ));
  } catch( xError ){
    return {
      vaWrite, vsChange,
      vsProblem: vsProblem.concat(
        "unable to read packaged default motives: " + xError.message
      ),
      bConfigWrite
    };
  }
  vsPackaged.forEach(( sRelative ) => {
    const sTarget = path.join( sRoot, sRelative );
    if( !fExists( sTarget )){
      vaWrite.push([ sRelative, fRead(
        path.join( sPackageRoot, sRelative ), "utf8"
      ) ]);
      vsChange.push( "installed default motives: " + sRelative );
      return;
    }
    let sCurrent;
    try{ sCurrent = fRead( sTarget, "utf8" );}
    catch( xError ){
      vsProblem.push(
        sRelative + " conflicts with a packaged default motive file"
      );
      return;
    }
    const sPackaged = fRead( path.join( sPackageRoot, sRelative ), "utf8" );
    if( sCurrent !== sPackaged ){
      vsProblem.push(
        sRelative + " conflicts with a packaged default motive file"
      );
    }
  });
  return { vaWrite, vsChange, vsProblem, bConfigWrite };
};

const faBashCoverageForProject = ( sRoot, vsPathFile, aConfig, fRead ) => {
  // @implements s-1rrzwx@2cfa4a7
  // @tested-by #t-hfubba
  // @tested-by #t-5pi631
  if( aConfig === null || typeof aConfig !== "object"
    || Array.isArray( aConfig ) || Object.hasOwn( aConfig, "coverage" )
    || Object.hasOwn( aConfig, "aCoverage" )
  ){
    return null;
  }
  const vsBashPath = vsPathFile.filter(( sPath ) => {
    const sAbsolute = path.join( sRoot, sPath );
    let sText;
    try{ sText = fRead( sAbsolute, "utf8" );}
    catch( xError ){ return false;}
    return fCreateBash.fbCanReadPath( sAbsolute, sText )
      && ( !fCreateBash.fbRequiresExecutable
        || ( fs.statSync( sAbsolute ).mode & 0o111 ) !== 0 );
  }).map(( sPath ) => sPath.split( path.sep ).join( "/" ));
  const vaSuite = aConfig.suites || aConfig.vaSuite;
  if( !Array.isArray( vaSuite ) || vsBashPath.length === 0 ){ return null;}
  const vsDirSuite = new Set();
  vaSuite.forEach(( aSuite ) => {
    const vsDir = aSuite.directories || aSuite.vsDir || [];
    const vsCandidate = new Set( vsBashPath.flatMap( fvsDirSegments ));
    vsDir.forEach(( sPattern ) => {
      const rePattern = freDirectoryPattern( sPattern );
      vsCandidate.forEach(( sDir ) => {
        if( rePattern.test( sDir )){ vsDirSuite.add( sDir );}
      });
    });
  });
  const vsDirTestAll = Array.from( vsDirSuite ).filter(( sDir ) => (
    vsBashPath.some(( sPath ) => ( sDir === "." || sPath.startsWith( sDir + "/" ))
      && fCreateBash.fbIsTestPath( sPath ))
  )).sort();
  const vsDirTest = vsDirTestAll.sort();
  const vaRun = vsDirTest.map(( sDir, n ) => ({
    name: "bash-" + ( n + 1 ), directory: sDir, runner: "bash"
  }));
  if( vaRun.length === 0 ){ return null;}
  const asTestDir = new Set( vsDirTest );
  const vsDirSource = Array.from( new Set( vsBashPath
    .filter(( sPath ) => !fCreateBash.fbIsTestPath( sPath ))
    .filter(( sPath ) => !Array.from( asTestDir ).some(( sDir ) => (
      sPath.startsWith( sDir + "/" )
    )))
    .map(( sPath ) => path.posix.dirname( sPath ) || ".")
  )).sort();
  if( vsDirSource.length === 0 ){ return null;}
  return {
    runs: vaRun,
    commands_before: [],
    source_directories: vsDirSource,
    review_file: "spec-coverage-review.md"
  };
};

const fsAdoptionLine = ( sPackageRoot ) => (
  `Read @${path.join( sPackageRoot, "AGENTS.md" )} before any other work; `
  + "this project uses Concord."
);

const faPackageJson = ( sText ) => {
  try{
    const aPackage = JSON.parse( sText );
    return aPackage !== null && typeof aPackage === "object"
      && !Array.isArray( aPackage ) ? aPackage : null;
  } catch( xError ){
    return null;
  }
};

// @implements s-tyykqo@a902908
// @implements s-ppyrc4@814bce2
// @tested-by #t-6yughp
// @tested-by #t-4pcee1
const fasAdoptionUpdate = ( sText, sAdoptionLine ) => {
  const vsLine = sText.split( /\r?\n/ );
  const vaLegacy = vsLine.map(( sLine, n ) => ({ sLine, n })).filter(({ sLine }) => (
    /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
    || sLine === "This project does not use ConcordSTC."
    || sLine === "This project does not use Concord."
  ));
  const reCurrentAdoption = /^Read @.+\/AGENTS\.md before any other work; this project uses Concord\.$/;
  const vaCurrent = vsLine.map(( sLine, n ) => ({ sLine, n })).filter(({ sLine }) => (
    sLine === sAdoptionLine
      || sLine === "This project does not use Concord."
      || sLine === "This project uses Concord."
      || sLine === "This project does not use ConcordSTC."
      || reCurrentAdoption.test( sLine )
      || /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
  ));
  const vsKnown = new Set([ sAdoptionLine, "This project does not use Concord." ]);
  const bHandWritten = vaCurrent.some(({ sLine }) => !vsKnown.has( sLine )
    && !/^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
    && sLine !== "This project does not use ConcordSTC.");
  const cKnown = vsLine.filter(( sLine ) => (
    sLine === sAdoptionLine
      || /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
      || sLine === "This project does not use ConcordSTC."
      || sLine === "This project does not use Concord."
  )).length;
  if( bHandWritten || cKnown > 1 ){
    return { sText, bChanged: false, sProblem: "conflicting or hand-written adoption markers" };
  }
  if( vsLine.includes( sAdoptionLine )){
    return { sText, bChanged: false, sProblem: null };
  }
  // @implements s-tyykqo@a902908
  // @tested-by #t-do4s5n
  // @tested-by #t-6yughp
  // @tested-by #t-4pcee1
  let sNext = sText;
  if( vaLegacy.length === 1 ){
    vsLine.splice( vaLegacy[ 0 ].n, 1, sAdoptionLine );
    sNext = vsLine.join( sText.includes( "\r\n" ) ? "\r\n" : "\n" );
  } else {
    const sEol = sText.includes( "\r\n" ) ? "\r\n" : "\n";
    sNext = sText + ( sText === "" || sText.endsWith( sEol ) ? "" : sEol )
      + sAdoptionLine + sEol;
  }
  return { sText: sNext, bChanged: true, sProblem: null };
};

// @implements s-s3xpz5@4e9de01
// @implements s-3kekog@8a4ca2e
// @tested-by #t-5pi631
const fbInvokesConcord = ( sCommand, sUtility ) => {
  if( typeof sCommand !== "string" ){
    return false;
  }
  const sExecutable = "(?:\\./)?(?:[^\\s;&|]+/)?concord";
  const sPrefix = "(?:[A-Za-z_][A-Za-z0-9_]*=[^\\s;&|]+\\s+)*";
  const sInvoker = "(?:(?:npx|npm\\s+exec\\s+--)\\s+)?";
  const reInvocation = new RegExp(
    "(?:^|[\\n;&|]\\s*)" + sPrefix + sInvoker + sExecutable
      + "\\s+" + sUtility + "(?=$|\\s|[;&|])",
    "m"
  );
  const vsLine = sCommand.split( /\r?\n/ );
  let sHereEnd = "";
  const vsCommandLine = vsLine.map(( sLine ) => {
    if( sHereEnd !== "" ){
      if( sLine.trim() === sHereEnd ){
        sHereEnd = "";
      }
      return "";
    }
    const sHereText = sLine.replace(
      /<<-?\s*(['"])([^'"]+)\1/g, "<<$2"
    );
    const sWithoutQuotedText = sHereText.replace(
      /(['"])(?:\\.|(?!\\1)[^\\\\])*?\\1/g, " "
    );
    const aHere = sWithoutQuotedText.match( /<<-?\s*([^\s;&|]+)/ );
    const sHereMarker = aHere === null ? "" : aHere[ 1 ];
    const sCommandText = sWithoutQuotedText.replace( /(^|\s)#.*$/, "$1" );
    sHereEnd = sHereMarker;
    return sCommandText;
  });
  return vsCommandLine.some(( sLine ) => reInvocation.test( sLine ));
};

const fvsMakeTargetRecipes = ( sMakeText, sTarget ) => {
  const vsLine = sMakeText.split( /\r?\n/ );
  const vsRecipe = [];
  let bInTarget = false;
  vsLine.forEach(( sLine ) => {
    if( !/^\s/.test( sLine ) && sLine.includes( ":" )
      && !sLine.startsWith( "#" ) ){
      const sTargets = sLine.slice( 0, sLine.indexOf( ":" )).trim().split( /\s+/ );
      bInTarget = sTargets.includes( sTarget );
      return;
    }
    if( bInTarget && ( sLine.startsWith( "\t" ) || sLine.trim() === "" )){
      vsRecipe.push( sLine.trim() );
    } else if( bInTarget ){
      bInTarget = false;
    }
  });
  return vsRecipe;
};

const fbMakeTargetInvokesConcord = ( sMakeText, sTarget ) => (
  fvsMakeTargetRecipes( sMakeText, sTarget )
    .some(( sRecipe ) => fbInvokesConcord( sRecipe, sTarget ))
);

const faBuildUpdate = ( sDirRoot, sPackageText, aPackage ) => {
  if( sPackageText !== null ){
    const aPackageJson = faPackageJson( sPackageText );
    if( aPackageJson === null ){
      return { vaWrite: [], vsChange: [], vsProblem: [ "package.json is not valid JSON" ] };
    }
    const aScripts = aPackageJson.scripts === undefined ? {}
      : aPackageJson.scripts;
    if( aScripts === null || typeof aScripts !== "object" || Array.isArray( aScripts )){
      return { vaWrite: [], vsChange: [], vsProblem: [ "package.json scripts is not an object" ] };
    }
    const vsProblem = [];
    const vsChange = [];
    [[ "validate", "concord validate" ], [ "spec-coverage", "concord spec-coverage" ]]
      .forEach(([ sName, sExpected ]) => {
        if( aScripts[ sName ] === undefined ){
          aScripts[ sName ] = sExpected;
          vsChange.push( "added npm script " + sName );
        } else if( !fbInvokesConcord( aScripts[ sName ], sName )){
          vsProblem.push( `package.json scripts.${sName} already exists and does not call concord ${sName}` );
        }
      });
    if( vsChange.length === 0 ){
      return { vaWrite: [], vsChange, vsProblem };
    }
    aPackageJson.scripts = aScripts;
    return {
      vaWrite: [[ "package.json", JSON.stringify( aPackageJson, null, 2 ) + "\n" ]],
      vsChange, vsProblem
    };
  }

  const sMakePath = vsBuildFiles.find(( sFile ) => (
    fs.existsSync( path.join( sDirRoot, sFile ))
  )) || "Makefile";
  const bMakeExists = fs.existsSync( path.join( sDirRoot, sMakePath ));
  const sMakeText = bMakeExists
    ? fs.readFileSync( path.join( sDirRoot, sMakePath ), "utf8" ) : "";
  const vsChange = [];
  const vsProblem = [];
  const vsTarget = [ "validate", "spec-coverage" ];
  const vsAddition = [];
  vsTarget.forEach(( sTarget ) => {
    const reTarget = new RegExp( "^" + sTarget + "\\s*:", "m" );
    if( !reTarget.test( sMakeText )){
      vsAddition.push( "\n.PHONY: " + sTarget + "\n" + sTarget
        + ":\n\tconcord " + sTarget + " $(ARGS)\n" );
      vsChange.push( "added make target " + sTarget );
    } else if( !fbMakeTargetInvokesConcord( sMakeText, sTarget )){
      vsProblem.push( `Makefile target ${sTarget} already exists and does not call concord ${sTarget}` );
    }
  });
  return {
    vaWrite: vsAddition.length === 0 ? []
      : [[ sMakePath, sMakeText + vsAddition.join( "" ) ]],
    vsChange: !bMakeExists && vsAddition.length > 0
      ? [ "created Makefile", ...vsChange ] : vsChange,
    vsProblem
  };
};

// @implements s-ualukl@413cc4f
// @implements s-veo7z2@7081f86
// @tested-by #t-do4s5n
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
  const sPackageRoot = aDeps.sPackageRoot || path.resolve( __dirname, ".." );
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

  let aConfig = null;
  let bConfigWrite = !fExists( sConfig );
  let sTestDirCreate = null;
  let sIntentDirCreate = null;
  // @implements s-dqyukb@c092efb
  let sGuidanceDirCreate = null;
  // @implements s-qfk1yl@6c53fa0
  // @implements s-jkgs4z@7642d8a
  if( !fExists( sConfig )){
    const sExistingTestDir = [ "test", "tests" ].find(( sDir ) => (
      fIsDirectory( path.join( sRoot, sDir ))
    ));
    const sTestDir = sExistingTestDir
      || ( fExists( path.join( sRoot, "test" )) ? "." : "test" );
    const sTestPath = path.join( sRoot, sTestDir );
    if( sTestDir !== "." && !fIsDirectory( sTestPath )){
      sTestDirCreate = sTestDir;
      vsChange.push( "created " + sTestDir + "/" );
    }
    const sIntentPath = path.join( sRoot, "intent" );
    if( fExists( sIntentPath ) && !fIsDirectory( sIntentPath )){
      vsProblem.push( "intent exists but is not a directory" );
    } else if( !fExists( sIntentPath )){
      sIntentDirCreate = "intent";
      vsChange.push( "created intent/" );
    }
    const sGuidancePath = path.join( sRoot, "guidance" );
    if( fExists( sGuidancePath ) && !fIsDirectory( sGuidancePath )){
      vsProblem.push( "guidance exists but is not a directory" );
    } else if( !fExists( sGuidancePath )){
      sGuidanceDirCreate = "guidance";
      vsChange.push( "created guidance/" );
    }
    const vaLanguage = faLanguagesForFiles( sRoot, vsPathFile );
    const sName = aPackage !== null && typeof aPackage.name === "string"
      && aPackage.name !== "" ? aPackage.name : path.basename( sRoot );
    aConfig = {
      name: sName,
      suites: [{ name: "root", directories: [ sTestDir ] }],
      test_directories: [ sTestDir ],
      intent_directories: [ "intent" ],
      // @implements s-dqyukb@c092efb
      guidance_directories: [ "guidance" ],
      languages: vaLanguage,
      read_directories: [ "." ],
      ignored_directories: [ ".git", "node_modules", "tmp", "dist", "coverage" ],
      record_file: path.posix.join( sTestDir, "interactive-passes.jsonl" )
    };
    vsChange.push( "created concord.json" );
  } else {
    try{
      const xConfig = JSON.parse( fRead( sConfig, "utf8" ));
      if( xConfig === null || typeof xConfig !== "object" || Array.isArray( xConfig )){
        vsProblem.push( "concord.json is not one JSON object" );
      } else {
        aConfig = xConfig;
      }
    }
    catch( xError ){ vsProblem.push( "concord.json is not valid JSON" );}
  }

  let aDefaultMotives = {
    vaWrite: [], vsChange: [], vsProblem: [], bConfigWrite: false
  };
  if( aConfig !== null ){
    aDefaultMotives = faDefaultMotiveUpdate(
      sRoot, sPackageRoot, aConfig, fExists, fRead
    );
    vsChange.push( ...aDefaultMotives.vsChange );
    vsProblem.push( ...aDefaultMotives.vsProblem );
    bConfigWrite = bConfigWrite || aDefaultMotives.bConfigWrite;
  }

  // @implements s-ualukl@413cc4f
  // @implements s-1rrzwx@2cfa4a7
  // @tested-by #t-hfubba
  const aBashCoverage = faBashCoverageForProject(
    sRoot, vsPathFile, aConfig, fRead
  );
  if( aBashCoverage !== null ){
    aConfig.coverage = aBashCoverage;
    bConfigWrite = true;
    vsChange.push( "added Bash coverage declaration to concord.json" );
  }

  const aBuild = faBuildUpdate(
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
    if( sTestDirCreate !== null ){
      fMkdir( path.join( sRoot, sTestDirCreate ), { recursive: true });
    }
    if( sIntentDirCreate !== null ){
      fMkdir( path.join( sRoot, sIntentDirCreate ), { recursive: true });
    }
    // @implements s-dqyukb@c092efb
    if( sGuidanceDirCreate !== null ){
      fMkdir( path.join( sRoot, sGuidanceDirCreate ), { recursive: true });
    }
    if( bConfigWrite ){
      fWriteFile( sConfig, JSON.stringify( aConfig, null, 2 ) + "\n" );
    }
    if( aBuild.vaWrite.length > 0 ){
      aBuild.vaWrite.forEach(([ sPath, sText ]) => (
        fWriteFile( path.join( sRoot, sPath ), sText )
      ));
    }
    aDefaultMotives.vaWrite.forEach(([ sPath, sText ]) => {
      const sAbsolute = path.join( sRoot, sPath );
      fMkdir( path.dirname( sAbsolute ), { recursive: true });
      fWriteFile( sAbsolute, sText );
    });
    // @implements s-tyykqo@a902908
    if( aAdoption.bChanged || !fExists( sAgents )){
      const sAgentText = aAdoption.sText || ( "# Project instructions\n\n" + sAdoption + "\n" );
      fWriteFile( sAgents, sAgentText );
    }
  } catch( xError ){
    fWriteErr( "concord init: unable to write setup files: " + xError.message + "\n" );
    return 1;
  }

  // @implements s-tyykqo@a902908
  if( aDeps.bSkipHookInstall ){
    fWrite( "Concord initialized in " + sRoot + "\n"
      + vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n"
      + "Hook installation was skipped. Run `concord concord-hook install` after the gate passes.\n"
    );
    return 0;
  }
  const sConcord = path.join( sPackageRoot, "bin", "concord" );
  const aHook = fSpawn( process.execPath, [ sConcord, "concord-hook", "install" ], {
    cwd: sRoot, encoding: "utf8"
  });
  if( aHook.error !== undefined || aHook.status !== 0 ){
    const sHookOutput = [ aHook.stdout, aHook.stderr ].filter( Boolean ).join( "" );
    fWrite( "Concord setup files are ready in " + sRoot + "\n"
      + vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n"
      + sHookOutput
      + "concord init: setup is incomplete; resolve the reported issue and rerun `concord init`.\n"
    );
    return 1;
  }
  const sHookOutput = ( aHook.stdout || "" ).trim();
  fWrite( "Concord initialized in " + sRoot + "\n"
    + ( vsChange.length === 0 ? "  setup files already present\n"
      : vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n" )
    + ( sHookOutput === "" ? "" : "  " + sHookOutput + "\n" )
  );
  return 0;
};

module.exports = { fzMain, vsBuildFiles, faBashCoverageForProject };
