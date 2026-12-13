"use strict";

const path = require( "path" );
const { fileURLToPath } = require( "url" );
const {
  nUnitFile,
  fxJsonRead,
  fsPathRel,
  fbInRootScope,
  fbPathInRoot,
  fbPathBuilt,
  LineUnits,
  fPlaceRun
} = require( "./spec-coverage-collect.js" );
const {
  fvnOffsetForPos, fvzCountForOffsets, ffnUnitForKey
} = require( "./spec-coverage-v8-ranges.js" );
const {
  fsPathSpawnLog, fsDirV8ForTest
} = require( "./spec-coverage-window.js" );
const { fvaScriptForDump } = require( "./spec-coverage-v8-dumps.js" );

const fsPathForUrl = ( sUrl ) => {
  if( typeof sUrl !== "string" || !sUrl.startsWith( "file://" )){
    return null;
  }
  try{ return fileURLToPath( sUrl );}
  catch( xErr ){ return null;}
};

class ChildCoverage {
  constructor( sDirRoot, sDirRun, index ){
    this.sDirRoot = sDirRoot;
    this.sDirRun = sDirRun;
    this.index = index;
  }

// @implements s-u7iaqo
// #im-88d6fb23
// @tested-by #it-tue43h
// @tested-by #it-y2xbek
// @tested-by #ut-1zpjb2
  faRecordMerged( aRecord ){
    const sPathTest = path.join( this.sDirRoot, aRecord.sPathTest );
    const aLog = fxJsonRead( fsPathSpawnLog( this.sDirRun, sPathTest ));
    const fnUnit = ffnUnitForKey( aRecord );
    const units = new LineUnits();
    units.fAddRecord( aRecord );
    ( aLog === null ? [] : aLog.vaSpawn ).forEach(( aSpawn ) => (
      this.fAddSpawn( units, aSpawn, fnUnit( aSpawn ))
    ));
    this.fcAddDir(
      units, fsDirV8ForTest( this.sDirRun, sPathTest ), nUnitFile
    );
    return {
      ...aRecord,
      aFile: units.faFile( aRecord.vaTest.length ),
      vaUnmeasured: units.fvaUnmeasured( aRecord.vaTest.length )
    };
  }

// @implements s-u7iaqo
// #im-52296422
// @tested-by #ut-prw6ul
  fAddSpawn( units, aSpawn, nUnit ){
    if( !aSpawn.bCarried ){
      units.fAddUnmeasured( "env", aSpawn.sCommand, [ nUnit ]);
      return;
    }
    const cDump = this.fcAddDir( units, aSpawn.sDirV8, nUnit );
    if( cDump === 0 && aSpawn.bNode ){
      units.fAddUnmeasured( "node", aSpawn.sCommand, [ nUnit ]);
    }
  }

  fcAddDir( units, sDir, nUnit ){
    const { cDump, vaScript } = fvaScriptForDump( sDir );
    vaScript.forEach(( aScript ) => this.fAddScript( units, aScript, nUnit ));
    return cDump;
  }

  fbScriptWanted( sPathAbs ){
    const sPathRelRun = fsPathRel( this.sDirRoot, sPathAbs );
    return fbPathInRoot( sPathRelRun ) && (
      fbInRootScope( this.sDirRoot, sPathRelRun )
      || fbPathBuilt( sPathRelRun )
      || this.index.fxMap( sPathAbs ) !== null
    );
  }

// @implements s-u7iaqo
// @implements s-3afft9
// @implements s-glhene
// #im-7ed414dd
// @tested-by #it-tep3n4
// @tested-by #it-8flymc
// @tested-by #ut-zr7b5c
  fAddScript( units, aScript, nUnit ){
    if( !aScript || typeof aScript !== "object" ){ return;}
    const sPathAbs = fsPathForUrl( aScript.url );
    if( sPathAbs === null || !this.fbScriptWanted( sPathAbs )){ return;}
    const aSource = this.index.faSource( sPathAbs );
    if( aSource === null ){ return;}
    const bInScope = fbInRootScope(
      this.sDirRoot, fsPathRel( this.sDirRoot, sPathAbs )
    );
    const vz = fvzCountForOffsets(
      fvnOffsetForPos( aSource.vaPos, aSource.vnLineStart ),
      aScript.functions || []
    );
    fPlaceRun( units, {
      sDirRoot: this.sDirRoot,
      sPathAbs,
      vaPos: aSource.vaPos,
      xMap: bInScope ? null : this.index.fxMap( sPathAbs ),
      index: this.index,
      vvnUnit: vz.map(( z ) => z > 0 ? [ nUnit ] : [])
    });
  }
}

module.exports = {
  fvzCountForOffsets, fvaScriptForDump, ffnUnitForKey, ChildCoverage
};
