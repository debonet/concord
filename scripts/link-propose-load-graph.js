"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fileURLToPath, pathToFileURL } = require( "url" );
const { resolve: fsImportResolve } = require(
  "@babel/core/lib/vendor/import-meta-resolve.js"
);
const { fsPosix } = require( "./spec-coverage-collect.js" );
const { fbScript, faFactsForFile } = require( "./link-propose-source.js" );

class LoadGraph {
  constructor(
    sDirRoot, vsDirIgnored, asTextForPath, aLanguageAccess = {}
  ){
    this.sDirReal = fs.realpathSync( sDirRoot );
    this.vsDirIgnored = vsDirIgnored;
    this.asTextForPath = asTextForPath;
    this.aLanguageAccess = aLanguageAccess;
    this.aaFactsForPath = new Map();
    this.asPathForKey = new Map();
    this.aasLoadForPath = new Map();
  }

  fsText( sPath ){
    if( this.asTextForPath.has( sPath )){
      return this.asTextForPath.get( sPath );
    }
    try{
      return fs.readFileSync( path.join( this.sDirReal, sPath ), "utf8" );
    }
    catch( xErr ){ return "";}
  }

  faFacts( sPath ){
    if( !this.aaFactsForPath.has( sPath )){
      this.aaFactsForPath.set(
        sPath, faFactsForFile(
          sPath, this.fsText( sPath ), this.aLanguageAccess
        )
      );
    }
    return this.aaFactsForPath.get( sPath );
  }

  fsPathProject( sPathAbs ){
    let sReal = null;
    try{ sReal = fs.realpathSync( sPathAbs );}
    catch( xErr ){ return null;}
    const sRel = path.relative( this.sDirReal, sReal );
    if( sRel === "" || sRel === ".."
      || sRel.startsWith( ".." + path.sep ) || path.isAbsolute( sRel )
    ){
      return null;
    }
    return sRel.split( path.sep ).some(( sPart ) => (
      this.vsDirIgnored.includes( sPart )
    )) ? null : fsPosix( sRel );
  }

  fsPathFresh( sDir, sSpecifier, sMode = "require" ){
    try{
      const sAbs = sMode === "import"
        ? fileURLToPath( fsImportResolve(
          sSpecifier,
          pathToFileURL( path.join( sDir, "__concord__.js" )).href
        ))
        : require.resolve( sSpecifier, { paths: [ sDir ]});
      return path.isAbsolute( sAbs ) ? this.fsPathProject( sAbs ) : null;
    }
    catch( xErr ){ return null;}
  }

  fsPathResolved( sPathFrom, sSpecifier, sMode = "require" ){
    const sDir = path.dirname( path.join( this.sDirReal, sPathFrom ));
    const sKey = sDir + "\0" + sMode + "\0" + sSpecifier;
    if( !this.asPathForKey.has( sKey )){
      this.asPathForKey.set( sKey, this.fsPathFresh(
        sDir, sSpecifier, sMode
      ));
    }
    return this.asPathForKey.get( sKey );
  }

  // @implements s-ozip2w
  // @tested-by #it-221ow7
  // @tested-by #ut-fyi11b
  // #im-0603efae
  fasLoad( sPath ){
    if( !this.aasLoadForPath.has( sPath )){
      const vaLoad = fbScript( sPath )
        ? this.faFacts( sPath ).vaLoad
        : [];
      this.aasLoadForPath.set( sPath, new Set( vaLoad
        .map(( aLoad ) => this.fsPathResolved(
          sPath, aLoad.sSpecifier, aLoad.sMode
        ))
        .filter(( sTarget ) => sTarget !== null )));
    }
    return this.aasLoadForPath.get( sPath );
  }

  // @implements s-2e76bt
  // @tested-by #ut-reztn4
  // #im-8688cf8b
  fasReach( sPath ){
    const asLoad = this.fasLoad( sPath );
    const asSeen = new Set([ sPath ]);
    const vsQueue = Array.from( asLoad );
    for( let n = 0; n < vsQueue.length; n++ ){
      const sNext = vsQueue[ n ];
      if( asSeen.has( sNext )){ continue;}
      asSeen.add( sNext );
      this.fasLoad( sNext ).forEach(( s ) => vsQueue.push( s ));
    }
    return new Set( Array.from( asSeen ).filter(( s ) => (
      s !== sPath && !asLoad.has( s )
    )));
  }
}

module.exports = { LoadGraph };
