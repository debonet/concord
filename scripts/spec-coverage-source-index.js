"use strict";

const fs = require( "fs" );
const path = require( "path" );
const convertSourceMap = require( "convert-source-map" );
const { createInstrumenter } = require( "istanbul-lib-instrument" );
const { defaults: aDefaultIstanbul } = require( "@istanbuljs/schema" );

const reMapFileComment = /[#@]\s*sourceMappingURL=(?!data:)/;
const reLineBreak = new RegExp(
  "\\r\\n?|[\\n" + String.fromCharCode( 0x2028, 0x2029 ) + "]", "g"
);
const vsParserPlugin = aDefaultIstanbul.instrumenter.parserPlugins
  .concat( "jsx" );

const fsTextBeside = ( sPathAbs, sName ) => fs.readFileSync(
  path.resolve( path.dirname( sPathAbs ), sName ), "utf8"
);

const fxMapForSource = ( sText, sPathAbs ) => {
  try{
    const converter = convertSourceMap.fromSource( sText )
      || convertSourceMap.fromMapFileSource( sText, ( sName ) => (
        fsTextBeside( sPathAbs, sName )
      ));
    return converter === null ? null : converter.toObject();
  }
  catch( xErr ){ return null;}
};

const fsKeyMapFile = ( sText, sPathAbs ) => (
  reMapFileComment.test( sText )
    ? JSON.stringify( fxMapForSource( sText, sPathAbs ))
    : ""
);

// @implements s-kmo08a
// #im-7454739c
// @tested-by #ut-2z56ph
const fvaPosStmtForSource = ( sText, sPath ) => {
  for( const bModule of [ false, true ] ){
    const instrumenter = createInstrumenter({
      esModules: bModule, parserPlugins: vsParserPlugin, compact: false
    });
    try{
      instrumenter.instrumentSync( sText, sPath );
      return Object.values( instrumenter.lastFileCoverage().statementMap )
        .map(( aLoc ) => aLoc.start );
    }
    catch( xErr ){ continue;}
  }
  return [];
};

const fsKeyForPos = ( aPos ) => aPos.line + ":" + aPos.column;

const fvnLineStart = ( sText ) => [ 0 ].concat(
  Array.from( sText.matchAll( reLineBreak ), ( vsMatch ) => (
    vsMatch.index + vsMatch[ 0 ].length
  ))
);

const faSourceForText = ( sText, sPathAbs ) => {
  const vaPos = fvaPosStmtForSource( sText, sPathAbs );
  return {
    vaPos,
    vnLineStart: fvnLineStart( sText ),
    asPos: new Set( vaPos.map( fsKeyForPos )),
    anLine: new Set( vaPos.map(( aPos ) => aPos.line ))
  };
};

class SourceIndex {
  constructor(){
    this.asTextForPath = new Map();
    this.aaSourceForPath = new Map();
    this.axMapForPath = new Map();
  }

  fsText( sPathAbs ){
    if( !this.asTextForPath.has( sPathAbs )){
      this.asTextForPath.set( sPathAbs, fs.existsSync( sPathAbs )
        ? fs.readFileSync( sPathAbs, "utf8" )
        : null
      );
    }
    return this.asTextForPath.get( sPathAbs );
  }

  faSource( sPathAbs ){
    if( !this.aaSourceForPath.has( sPathAbs )){
      const sText = this.fsText( sPathAbs );
      this.aaSourceForPath.set( sPathAbs, sText === null
        ? null
        : faSourceForText( sText, sPathAbs )
      );
    }
    return this.aaSourceForPath.get( sPathAbs );
  }

  fasPos( sPathAbs ){
    const aSource = this.faSource( sPathAbs );
    return aSource === null ? null : aSource.asPos;
  }

  fxMap( sPathAbs ){
    if( !this.axMapForPath.has( sPathAbs )){
      const sText = this.fsText( sPathAbs );
      this.axMapForPath.set( sPathAbs, sText === null
        ? null
        : fxMapForSource( sText, sPathAbs )
      );
    }
    return this.axMapForPath.get( sPathAbs );
  }
}

module.exports = {
  fxMapForSource,
  fsKeyMapFile,
  fvaPosStmtForSource,
  fsKeyForPos,
  fvnLineStart,
  SourceIndex
};
