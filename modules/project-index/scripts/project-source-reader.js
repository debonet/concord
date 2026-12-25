"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSpecMethods } = require( "./project-source-specifications.js" );
const { faTestMethods } = require( "./project-source-tests.js" );
const { faImplementationMethods } = require( "./project-source-implementation.js" );
const { faSidecars } = require( "./sidecar-reading.js" );
const { faCacheMethods } = require( "./project-source-cache.js" );
const { faWorklistMethods } = require( "./project-source-worklist.js" );
const { faObservationMethods } = require( "../../observations/scripts/project-source-observations.js" );
const { fvaWalkProjectPaths } = require( "./project-path-walking.js" );
const { faInputForReader } = require( "./project-source-assembly.js" );
const { faCreateSidecarTargetClassifier } = require(
  "./sidecar-target-classification.js"
);
const { faGeneratedOutput } = require( "./generated-output-exclusion.js" );
const { faProjectBoundaryInventory } = require( "./project-boundary-discovery.js" );

// @implements s-57qj65
// @implements s-1ecvra
// @implements s-euw8hd
// @implements s-7gkzjj
// @implements s-f9q1v6
// @implements s-ae0525
// @implements s-0w0xbo
// @tested-by #ut-4q9bo3
// @tested-by #ut-5nq9ce
// #im-e6613f50
const faSourceReader = ({
  ConfigReader, sFileConfig, fsPosix, fbTestPathForLanguage,
  fsPathClean, faLanguageForPath, ftMaskForPath, fsNormalForFile, faOverlay,
  fsDiffForOverlay,
  fbFileForLanguages, maLanguage
}) => {
  const { fsSidecarTargetState } = faCreateSidecarTargetClassifier({
    faLanguageForPath
  });

class TreeReader {
  constructor( sDirRoot, aConfig, aParseCache ){
    this.sDirRoot = sDirRoot;
    this.aConfig = aConfig;
    this.aParseCache = aParseCache;
    this.configReader = new ConfigReader( sDirRoot );
    this.faLanguageForPath = faLanguageForPath;
    this.ftMaskForPath = ftMaskForPath;
    this.fsNormalForFile = fsNormalForFile;
    this.fsDiffForOverlay = fsDiffForOverlay;
    this.vaGeneratedOutput = [];
    const aBoundary = faProjectBoundaryInventory(
      sDirRoot, aConfig, this.fvsDirExpanded(
        ( aConfig.vsDirRead || []).concat(
          ( aConfig.vaSuite || []).flatMap(( aSuite ) => aSuite.vsDir || [])
        )
      )
    );
    this.vsProjectExcludedRoot = aBoundary.vsExcludedRoot;
    this.vaProjectBoundaryIssue = aBoundary.vaIssue;
    this.vaChildProjectStatus = aBoundary.vaChildStatus;
  }

  // @implements s-6g7x55
  // @implements s-6g7x56
  // #im-0e993a74
  // @tested-by #ut-prjbd9
  fvsPathUnder( sDirRel, fbKeep ){
    return fvaWalkProjectPaths(
      this.sDirRoot, [ sDirRel ], this.aConfig.vsDirIgnored,
      this.vsProjectExcludedRoot
    )
      .filter( fbKeep )
  }

  // @------
  // @implements s-6b1d9f
  // @implements s-bnd016
  // @tested-by #ut-c4q7n2
  // #im-7ac3e914
  fvaFile( vsPath ){
    return vsPath
      .filter(( sPath ) => !this.vsProjectExcludedRoot.some(( sRoot ) => (
        sPath === sRoot || sPath.startsWith( sRoot.replace( /\/$/u, "" ) + "/" )
      )))
      .filter(( sPath ) => (
        fs.statSync( path.join( this.sDirRoot, sPath )).isFile()
      ))
      .map(( sPath ) => this.faFile( sPath ))
      .filter(( aFile ) => {
        const aGenerated = faGeneratedOutput(
          aFile.sPath, aFile.sText, ( sPath ) => this.fsTextAt( sPath )
        );
        if( aGenerated === null ){ return true; }
        if( !this.vaGeneratedOutput.some(( aExisting ) => (
          aExisting.path === aGenerated.path
        ))){ this.vaGeneratedOutput.push( aGenerated ); }
        return !aGenerated.bExcludeFromIndexes;
      });
  }

  // @implements s-1222cf
  // #im-96e46628
  // @tested-by #ut-b8qq2j
  faFile( sPath ){
    const sPathRelative = path.isAbsolute( sPath )
      ? path.relative( this.sDirRoot, sPath ) : sPath;
    const sPathFull = path.join( this.sDirRoot, sPathRelative );
    const stat = fs.statSync( sPathFull, { bigint: true });
    const aParseCache = this.aParseCache;
    let bRead = false;
    let sText;
    return {
      sPath: sPathRelative,
      nSize: stat.size.toString(),
      sMtimeNs: stat.mtimeNs.toString(),
      get sText(){
        if( !bRead ){
          sText = aParseCache == null
            ? fs.readFileSync( sPathFull, "utf8" )
            : aParseCache.fsText(
              sPathRelative, stat.size.toString(), stat.mtimeNs.toString(),
              () => fs.readFileSync( sPathFull, "utf8" )
            );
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
    if( this.fsKind( sPath ) !== "file" ){ return null;}
    const sRelative = path.isAbsolute( sPath )
      ? path.relative( this.sDirRoot, sPath ) : sPath;
    return this.faFile( sRelative ).sText;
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
    fsPosix, fbFileForLanguages
  }),
  faSidecars({ fsPosix, fsSidecarTargetState, faOverlay }),
  faCacheMethods(),
  faWorklistMethods(),
  faObservationMethods()
);


  return { TreeReader };
};

module.exports = { faSourceReader, faInputForReader };
