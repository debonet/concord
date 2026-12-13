"use strict";

const fs = require( "fs" );
const path = require( "path" );

const vsBuildFiles = [ "Makefile", "makefile", "GNUmakefile" ];

const faPackageJson = ( sText ) => {
  try{
    const aPackage = JSON.parse( sText );
    return aPackage !== null && typeof aPackage === "object"
      && !Array.isArray( aPackage ) ? aPackage : null;
  } catch( xError ){
    return null;
  }
};

// @implements s-3kekog
// #im-aabd71e7
// @tested-by #it-5pi631
// @tested-by #ut-n4jz0d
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

// @implements s-s3xpz5
// #im-377abe70
// @tested-by #it-5pi631
// @tested-by #ut-pnhmu8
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
      : [[ sMakePath, sMakeText + vsAddition.join( "" )]],
    vsChange: !bMakeExists && vsAddition.length > 0
      ? [ "created Makefile", ...vsChange ] : vsChange,
    vsProblem
  };
};

module.exports = {
  vsBuildFiles, faPackageJson, fbInvokesConcord, fvsMakeTargetRecipes,
  fbMakeTargetInvokesConcord, faBuildUpdate
};
