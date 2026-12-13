"use strict";

const path = require( "path" );
const { faModules } = require( "./modularization.js" );

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-2bfaga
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
  const maIntegrationModule = new Map();
  faModules( aModel ).modules.forEach(( aModule ) => (
    ( aModule.implementation_groups || []).forEach(( aGroup ) => (
      ( aGroup.integration_test_unit_keys || []).forEach(( sId ) => {
        const vsModule = maIntegrationModule.get( sId ) || new Set();
        vsModule.add( aModule.id );
        maIntegrationModule.set( sId, vsModule );
      })
    ))
  ));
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
