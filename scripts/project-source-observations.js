"use strict";

const fs = require( "fs" );
const path = require( "path" );

const faObservationMethods = () => {
  const faRecordForLine = ( sLine ) => {
    try{
      const aRecord = JSON.parse( sLine );
      return aRecord !== null && typeof aRecord.sId === "string"
        ? aRecord
        : null;
    }
    catch( e ){
      return null;
    }
  };

  return {
  faObservationFile(){
    const sPath = this.aConfig.sPathObservations;
    // @implements s-89dowx
    // #im-4327a990
    // @tested-by #it-xaz16r
    // @tested-by #ut-i8exqj
    if( sPath === undefined ){ return null;}
    // @implements s-jt2a2g
    // #im-8998a16e
    // @tested-by #it-xaasei
    // @tested-by #ut-jubxvc
    const sText = this.fsTextAt( sPath );
    return sText === null ? null : { sPath, sText };
  },

  // @implements s-h01tkj
  // @implements s-93c911
  // #im-3e5bd776
  // @tested-by #ut-o74i8b
  faObservationInput(){
    const aFile = this.faObservationFile();
    return {
      sPathObs: aFile === null ? null : aFile.sPath,
      sTextObs: aFile === null ? null : aFile.sText,
      vaRules: ( this.aConfig.vsPathRules || []).map(( sPath ) => ({
        sPath, sText: this.fsTextAt( sPath )
      })),
      vaCode: this.fvaFileCiting()
    };
  },

  fvaRecord(){
    const sPath = path.join( this.sDirRoot, this.aConfig.sPathRecord );
    if( !fs.existsSync( sPath )){ return [];}
    return fs.readFileSync( sPath, "utf8" ).split( "\n" )
      .map( faRecordForLine )
      .filter( Boolean );
  },

  fAppendRecord( aRecord ){
    const sPath = path.join( this.sDirRoot, this.aConfig.sPathRecord );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.appendFileSync( sPath, JSON.stringify( aRecord ) + "\n" );
  }
  };
};

module.exports = { faObservationMethods };
