"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSpecMethods } = require( "./spec-map-source-specs.js" );
const { faTestMethods } = require( "./spec-map-source-tests.js" );
const { faImplementationMethods } = require( "./spec-map-source-implementation.js" );
const { faCacheMethods } = require( "./spec-map-source-cache.js" );
const { faWorklistMethods } = require( "./spec-map-source-worklist.js" );
const { faObservationMethods } = require( "./spec-map-source-observations.js" );

const faSourceReader = ({
  ConfigReader, sFileConfig, fbPathIgnored, fsPosix, fbTestPathForLanguage,
  fsPathClean, faLanguageForPath, faOverlay, fsDiffForOverlay, fsSidecarTargetState,
  fbFileForLanguages, faRecordForLine, maLanguage, fvaCodeWithoutSuiteFiles
}) => {
class TreeReader {
  constructor( sDirRoot, aConfig, aParseCache ){
    this.sDirRoot = sDirRoot;
    this.aConfig = aConfig;
    this.aParseCache = aParseCache;
    this.configReader = new ConfigReader( sDirRoot );
  }

  fvsPathUnder( sDirRel, fbKeep ){
    const sDir = path.join( this.sDirRoot, sDirRel );
    if( !fs.existsSync( sDir )){ return [];}
    return fs.readdirSync( sDir, { recursive: true })
      .map(( sPathRel ) => path.join( sDirRel, sPathRel ))
      .filter(( sPath ) => !fbPathIgnored(
        sPath, this.aConfig.vsDirIgnored
      ))
      .filter( fbKeep )
      .sort();
  }

  fvaFile( vsPath ){
    return vsPath
      .filter(( sPath ) => (
        fs.statSync( path.join( this.sDirRoot, sPath )).isFile()
      ))
      .map(( sPath ) => this.faFile( sPath ));
  }

  faFile( sPath ){
    const sPathFull = path.join( this.sDirRoot, sPath );
    const stat = fs.statSync( sPathFull, { bigint: true });
    let bRead = false;
    let sText;
    return {
      sPath,
      nSize: stat.size.toString(),
      sMtimeNs: stat.mtimeNs.toString(),
      get sText(){
        if( !bRead ){
          sText = fs.readFileSync( sPathFull, "utf8" );
          bRead = true;
        }
        return sText;
      }
    };
  }

  fbExists( sPath ){
    return fs.existsSync( path.join( this.sDirRoot, sPath ));
  }

  fsKind( sPath ){
    const sPathFull = path.resolve( this.sDirRoot, sPath );
    if( !fs.existsSync( sPathFull )){ return null;}
    const stat = fs.statSync( sPathFull );
    if( stat.isFile()){ return "file";}
    return stat.isDirectory() ? "dir" : null;
  }

  fsTextAt( sPath ){
    return this.fsKind( sPath ) === "file"
      ? fs.readFileSync( path.resolve( this.sDirRoot, sPath ), "utf8" )
      : null;
  }

  fyBytesAt( sPath ){
    return this.fsKind( sPath ) === "file"
      ? fs.readFileSync( path.resolve( this.sDirRoot, sPath ))
      : null;
  }

}

Object.assign(
  TreeReader.prototype,
  faSpecMethods({ ConfigReader, sFileConfig, fsPosix, fsPathClean }),
  faTestMethods({
    maLanguage, fsPosix, fbTestPathForLanguage, faLanguageForPath, faOverlay
  }),
  faImplementationMethods({
    fsPosix, fsSidecarTargetState, faOverlay, fbFileForLanguages,
    fvaCodeWithoutSuiteFiles
  }),
  faCacheMethods(),
  faWorklistMethods(),
  faObservationMethods({ faRecordForLine })
);


  return { TreeReader };
};

module.exports = { faSourceReader };
