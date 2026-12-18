"use strict";

const path = require( "path" );
const fs = require( "fs" );
const { faImplementationRegions } = require( "./modularization-regions.js" );

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-2bfaga
// @implements s-hwxj1z
// @implements s-ebe9ee
// #im-91eb4e6f
// @tested-by #ut-htyt7z
// @tested-by #ut-2plz6g
const fsCompletenessLine = ( aModel, aMap, reader ) => {
  const fCount = ( nCount, sOne, sMany ) => (
    nCount + " " + ( nCount === 1 ? sOne : sMany )
  );
  const vsDirSpecs = reader === undefined ? null
    : reader.fvsDirExpanded( reader.aConfig.dirs_specs || [ "specs" ])
      .map( fsPosix );
  const nIncompleteSpecs = aModel.vaSpecParsed.filter(( aSpec ) => (
    !aSpec.bComplete && ( vsDirSpecs === null || vsDirSpecs.some(( sDir ) => (
      aSpec.sPath === sDir || aSpec.sPath.startsWith( sDir + "/" )
    )))
  )).length;
  const nPlaceholderStmt = aMap.vaPlaceholder.filter(( aMarker ) => (
    aMarker.sType === "s"
  )).length;
  const nNoImplementation = aMap.vaNoImplementation.filter(( aStmt ) => (
    aStmt.sId !== null && !aStmt.bNotImplemented
  )).length;
  const vaTestUnit = aModel.vaCallTest || [];
  const cUnitTest = vaTestUnit.filter(( aCall ) => aCall.sTestKind === "unit").length;
  const cIntegrationTest = vaTestUnit.filter(( aCall ) => (
    aCall.sTestKind === "integration"
  )).length;
  const cUnclassifiedTest = vaTestUnit.filter(( aCall ) => (
    aCall.sTestKind === "unclassified"
  )).length;
  let aModuleMap = null;
  const sModuleMap = reader?.sDirRoot
    ? path.join( reader.sDirRoot, ".concord/module-map.json" ) : null;
  try {
    if( sModuleMap && fs.existsSync( sModuleMap )){
      const aRead = JSON.parse( fs.readFileSync( sModuleMap, "utf8" ));
      if( aRead.schema_version === 2 && Array.isArray( aRead.modules )){
        aModuleMap = aRead;
      }
    }
  } catch {}
  const fsModulePath = ( sPath ) => typeof sPath === "string"
    ? sPath.replace( /\\/g, "/" ) : "";
  const faModules = aModuleMap?.modules || [];
  const faModuleForPath = ( sRawPath ) => {
    const sPath = fsModulePath( sRawPath );
    const vaOwner = faModules.filter(( aModule ) => {
      const sDirectory = fsModulePath( aModule.directory || "" )
        .replace( /\/$/u, "" );
      return sDirectory && (sPath === sDirectory
        || sPath.startsWith( sDirectory + "/" )
        || ( aModule.source_files || []).includes( sPath ));
    });
    return vaOwner.length === 1 ? vaOwner[ 0 ].id : null;
  };
  const maIntegrationModule = new Map();
  faImplementationRegions( aModel ).forEach(( aRegion ) => {
    const sModule = faModuleForPath( aRegion.path );
    if( !sModule ){ return;}
    aRegion.integration_test_unit_keys.forEach(( sId ) => {
      const vsModule = maIntegrationModule.get( sId ) || new Set();
      vsModule.add( sModule );
      maIntegrationModule.set( sId, vsModule );
    });
  });
  const cCrossModuleIntegration = Array.from( maIntegrationModule.values())
    .filter(( vsModule ) => vsModule.size > 1).length;
  return "Completeness: " + [
    fCount( nIncompleteSpecs, "incomplete spec", "incomplete specs" ),
    fCount( nPlaceholderStmt, "placeholder statement ID", "placeholder statement IDs" ),
    fCount( aMap.vaUnproved.length, "statement without test proof", "statements without test proof" ),
    fCount( nNoImplementation, "statement without implementation evidence", "statements without implementation evidence" ),
    fCount( aMap.vaNoTestUnit.length, "implementation region without a unit-test link", "implementation regions without a unit-test link" ),
    fCount( cUnitTest, "unit test", "unit tests" ),
    fCount( cIntegrationTest, "integration test", "integration tests" ),
    fCount( cUnclassifiedTest, "unclassified legacy test unit", "unclassified legacy test units" ),
    fCount( cCrossModuleIntegration, "integration test spanning modules", "integration tests spanning modules" )
  ].join( "; " );
};

module.exports = { fsCompletenessLine };
