"use strict";

const { fsHash, fsId, fss } = require( "./modularization-common.js" );

// @implements s-8d2du5
// @implements s-w7v08t
// @implements s-xsny4r
// @implements s-wd7nds
// #im-b54f00ac
// @tested-by #it-kb6he3
// @tested-by #it-0e1f1q
// @tested-by #ut-bni726
const faRecommendation = ( sKind, vaGroup, nScore, aOptions = {} ) => {
  const fsRegionPath = ( sRegion ) => sRegion.replace( /:\d+-\d+$/, "" );
  const vaAffectedPath = fss( vaGroup.flatMap(( aGroup ) => [
    ...( aGroup.paths || [ aGroup.path ]),
    ...( aGroup.test_paths || [] ),
    ...( aGroup.implementation_regions || []).map( fsRegionPath )
  ]).concat( aOptions.additional_paths || [] ));
  const aIdentity = {
    kind: sKind,
    paths: vaAffectedPath,
    groups: vaGroup.map(( aGroup ) => ({
      path: aGroup.path,
      paths: fss( aGroup.paths || [ aGroup.path ]),
      specification_ids: fss( aGroup.specification_ids || [] ),
      test_unit_ids: fss( aGroup.test_unit_ids || [] ),
      integration_test_unit_ids: fss( aGroup.integration_test_unit_ids || [] ),
      test_paths: fss( aGroup.test_paths || [] ),
      motive_root_ids: fss( aGroup.motive_root_ids || [] ),
      implementation_regions: fss( aGroup.implementation_regions || [] ),
      ...( typeof aGroup.module_id === "string" ? { module_id: aGroup.module_id } : {}),
      ...( typeof aGroup.module_name === "string" ? { module_name: aGroup.module_name } : {}),
      ...( typeof aGroup.artifact_kind === "string"
        ? { artifact_kind: aGroup.artifact_kind } : {}),
      ...( aGroup.source_statement_ids ? {
        source_statement_ids: fss( aGroup.source_statement_ids )
      } : {}),
      ...( aGroup.cross_module_test_unit_ids ? {
        cross_module_test_unit_ids: fss( aGroup.cross_module_test_unit_ids )
      } : {})
    })).sort(( aA, aB ) => JSON.stringify( aA ).localeCompare( JSON.stringify( aB )))
  };
  if( aOptions.identity !== undefined ){
    aIdentity.extra = aOptions.identity;
  }
  const aFingerprint = {
    kind: aIdentity.kind,
    paths: aIdentity.paths,
    groups: aIdentity.groups.map(( aGroup ) => ({
      path: aGroup.path,
      specification_ids: aGroup.specification_ids,
      test_unit_ids: aGroup.test_unit_ids,
      integration_test_unit_ids: aGroup.integration_test_unit_ids,
      test_paths: aGroup.test_paths,
      motive_root_ids: aGroup.motive_root_ids,
      ...( aGroup.module_id ? { module_id: aGroup.module_id } : {}),
      ...( aGroup.artifact_kind ? { artifact_kind: aGroup.artifact_kind } : {}),
      ...( aGroup.source_statement_ids
        ? { source_statement_ids: aGroup.source_statement_ids } : {}),
      ...( aGroup.cross_module_test_unit_ids
        ? { cross_module_test_unit_ids: aGroup.cross_module_test_unit_ids } : {})
    }))
  };
  if( aOptions.identity !== undefined ){
    aFingerprint.extra = aOptions.identity;
  }
  const evidence_fingerprint = fsHash( aFingerprint );
  return {
    id: fsId( aFingerprint ),
    kind: sKind,
    affected_paths: aIdentity.paths,
    scope: { kind: sKind, affected_paths: aIdentity.paths },
    groups: aIdentity.groups,
    evidence: aIdentity,
    evidence_fingerprint,
    ...( Number.isFinite( nScore ) ? { independence_score: nScore } : {}),
    ...( aOptions.fields || {})
  };
};

module.exports = { faRecommendation };
