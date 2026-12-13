"use strict";

const crypto = require( "crypto" );
const { fsTestIdentityTag, fbOverlap, fss } = require( "./modularization-common.js" );

// @implements s-zxb5ug
// @implements s-kzu5e6
// @implements s-jfjxwk
// #im-0f9da906
// @tested-by #it-kb6he3
// @tested-by #it-4qso4h
// @tested-by #ut-svvww1
// @tested-by #ut-eaed6y
const faImplementationRegions = ( aModel ) => {
  const maRegion = new Map();
  ( aModel.aLines?.vaImplements || []).filter(( aRef ) => (
    aRef.sReason === null && aRef.sId
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  )).forEach(( aRef ) => {
    const sPath = aRef.sPathCode || aRef.sPath;
    const sKey = JSON.stringify([ sPath, aRef.nSourceStartLine, aRef.nSourceEndLine ]);
    const sLegacyIdentity = crypto.createHash( "sha256" )
      .update( `${sPath}:${aRef.bFileWide ? "whole-file" : `L${aRef.nSourceStartLine}-L${aRef.nSourceEndLine - 1}`}` )
      .digest( "hex" ).slice( 0, 8 );
    const aRegion = maRegion.get( sKey ) || {
      path: sPath, start_line: aRef.nSourceStartLine,
      end_line: aRef.nSourceEndLine, specification_ids: new Set(),
      implementation_id: "#im-" + ( aRef.sImplementationId || sLegacyIdentity ),
      test_unit_ids: new Set(), integration_test_unit_ids: new Set(),
      integration_test_unit_keys: new Set(), test_paths: new Set()
    };
    aRegion.specification_ids.add( aRef.sId );
    maRegion.set( sKey, aRegion );
  });
  const vaTested = ( aModel.aLines?.vaTestedBy || []).filter(( aRef ) => (
    aRef.sReason === null && aRef.sTestUnitId && !aRef.bLegacyTestFile
      && !aRef.bLegacyTestUnit
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  ));
  const vaRegion = Array.from( maRegion.values());
  vaTested.forEach(( aRef ) => vaRegion.forEach(( aRegion ) => {
    if( aRegion.path === ( aRef.sPathCode || aRef.sPath )
      && fbOverlap( aRegion, aRef )
    ){
      if( aRef.sTestKind === "unit" ){
        const sTag = fsTestIdentityTag( aRef.sTestUnitId, "unit" );
        if( sTag !== null ){ aRegion.test_unit_ids.add( sTag ); }
      }
      else if( aRef.sTestKind === "integration" ){
        aRegion.integration_test_unit_keys.add( aRef.sTestUnitId );
        const sTag = fsTestIdentityTag( aRef.sTestUnitId, "integration" );
        if( sTag !== null ){ aRegion.integration_test_unit_ids.add( sTag ); }
      }
      if( aRef.sTestPath ){ aRegion.test_paths.add( aRef.sTestPath ); }
    }
  }));
  return vaRegion.map(( aRegion ) => ({
    path: aRegion.path, start_line: aRegion.start_line,
    end_line: aRegion.end_line,
    implementation_id: aRegion.implementation_id,
    specification_ids: fss( Array.from( aRegion.specification_ids )),
    test_unit_ids: fss( Array.from( aRegion.test_unit_ids )),
    integration_test_unit_ids: fss( Array.from( aRegion.integration_test_unit_ids )),
    integration_test_unit_keys: fss( Array.from( aRegion.integration_test_unit_keys )),
    test_paths: fss( Array.from( aRegion.test_paths ))
  }));
};

module.exports = { faImplementationRegions };
