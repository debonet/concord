"use strict";

const { faModules } = require( "./modularization.js" );

// @implements s-2e9b6c
// @implements s-zujel9
// @implements s-r3l8q2
// @implements s-28bef2
// @implements s-f8d5fw
// @implements s-efynm1
// @implements s-ndiby3
// @tested-by #ut-d8r2m1
// @tested-by #ut-3626e8
// #im-912ff0a0
const fvaUnitTestStructureBad = ( aModel ) => {
  const vaImplementation = ( aModel.aLines?.vaImplements || []).filter(( aRef ) => (
    aRef.sReason === null
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  ));
  const vaTestedBy = ( aModel.aLines?.vaTestedBy || []).filter(( aRef ) => (
    aRef.sReason === null
      && aRef.sTestUnitId && !aRef.bLegacyTestFile && !aRef.bLegacyTestUnit
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  ));
  const maProvedIdForUnit = new Map();
  ( aModel.vaTestParsed || []).forEach(( aTest ) => {
    ( aTest.vaCall || []).filter(( aCall ) => aCall.sKind === "test"
      && aCall.sUnitId !== null ).forEach(( aCall ) => {
      const vsId = new Set(( aTest.vaLink || [])
        .filter(( aLink ) => aLink.sReason === null
          && aLink.nRegionStart < aCall.nEnd
          && aLink.nRegionEnd > aCall.nStart )
        .map(( aLink ) => aLink.aStmt?.sId )
        .filter( Boolean ));
      maProvedIdForUnit.set( aCall.sUnitId, vsId );
    });
  });
  const maRegionForUnit = new Map();
  vaTestedBy.forEach(( aRef ) => {
    const sPath = aRef.sPathCode || aRef.sPath;
    const vsProved = maProvedIdForUnit.get( aRef.sTestUnitId ) || new Set();
    vaImplementation.filter(( aImpl ) => (
      ( aImpl.sPathCode || aImpl.sPath ) === sPath
      && aImpl.nSourceStartLine < aRef.nSourceEndLine
      && aImpl.nSourceEndLine > aRef.nSourceStartLine
      && vsProved.has( aImpl.sId )
    )).forEach(( aImpl ) => {
      const sKey = aImpl.sImplementationId || JSON.stringify([
        sPath, aImpl.nSourceStartLine, aImpl.nSourceEndLine
      ]);
      const maRegion = maRegionForUnit.get( aRef.sTestUnitId ) || new Map();
      maRegion.set( sKey, {
        sPath, nStart: aImpl.nSourceStartLine,
        nEnd: aImpl.nSourceEndLine
      });
      maRegionForUnit.set( aRef.sTestUnitId, maRegion );
    });
  });
  const aModules = faModules( aModel );
  const vaBad = [];
  ( aModel.vaTestParsed || []).flatMap(( aTest ) => ( aTest.vaCall || [])
    .filter(( aCall ) => aCall.sKind === "test"
      && aCall.sTestKind === "unit"
      && typeof aCall.sUnitId === "string"
      && aCall.sUnitId.startsWith( "ut-" ))
    .map(( aCall ) => ({ ...aCall, sPath: aTest.sPath })))
    .forEach(( aCall ) => {
      const vaRegion = Array.from(
        maRegionForUnit.get( aCall.sUnitId )?.values() || []
      );
      if( vaRegion.length !== 1 ){
        vaBad.push({
          sPath: aCall.sPath,
          nLine: aCall.nFirstLine,
          sProblem: `unit test #${aCall.sUnitId} must name exactly one implementation region; found ${vaRegion.length}`
        });
        return;
      }
      const { sPath, nStart, nEnd } = vaRegion[ 0 ];
      const cModule = ( aModules.modules || []).filter(( aModule ) => (
        ( aModule.implementation_groups || []).some(( aGroup ) => (
          aGroup.path === sPath && aGroup.start_line === nStart
            && aGroup.end_line === nEnd
        ))
      )).length;
      if( cModule !== 1 ){
        vaBad.push({
          sPath: aCall.sPath,
          nLine: aCall.nFirstLine,
          sProblem: `unit test #${aCall.sUnitId} must belong to exactly one module; found ${cModule}`
        });
      }
    });
  return vaBad.sort(( aA, aB ) => (
    aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
  ));
};

module.exports = { fvaUnitTestStructureBad };
