"use strict";

const fs = require( "fs" );
const path = require( "path" );
const fCreateBash = require( "../../module-4a54c738331d3656/scripts/languages/bash.js" );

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

// @implements s-k278ub
// @implements s-cct5nz
// #im-de357bb9
// @tested-by #ut-7akgj9
const faBashCoverageForProject = ( sRoot, vsPathFile, aConfig, fRead ) => {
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

// @implements s-hbihgz
// @implements s-fm77yc
// #im-f8b320c6
// @tested-by #it-hfubba
// @tested-by #it-0vz1s0
// @tested-by #it-69ue98
// @tested-by #ut-xccclp
const fbApplyBashCoverageForInit = ( aConfig, aBashCoverage, vsChange ) => {
  if( aBashCoverage === null ){ return false;}
  aConfig.coverage = aBashCoverage;
  vsChange.push( "added Bash coverage declaration to concord.json" );
  return true;
};

module.exports = { faBashCoverageForProject, fbApplyBashCoverageForInit };
