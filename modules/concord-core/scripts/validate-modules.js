"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const {
  faReadActiveModuleMap, faValidateModuleMap, fsModuleValidationIssue
} = require( "./module-validation.js" );

const sUsage = "usage: concord validate-modules [--help]\n";
const fsUnassigned = ( aResult ) => {
  const aUnassigned = aResult.vaUnassigned;
  const vaLine = [];
  [
    [ "specification_ids", "specifications" ],
    [ "implementation_ids", "implementations" ],
    [ "unit_test_ids", "unit tests" ],
    [ "integration_test_ids", "integration tests (intentionally unassigned)" ]
  ].forEach(([ sKey, sLabel ]) => {
    const vsId = aUnassigned[ sKey ] || [];
    if( vsId.length ){
      vaLine.push( `  Unassigned ${sLabel} (${vsId.length}): ${vsId.join( ", " )}` );
    }
  });
  return vaLine.length ? "\n" + vaLine.join( "\n" ) + "\n" : "";
};
const fsDependencies = ( aResult ) => aResult.vaDependency.length
  ? "\nRecomputed module dependencies\n" + aResult.vaDependency.map(( aEdge ) => (
    `  ${aEdge.from} -> ${aEdge.to}  ${aEdge.path}:${aEdge.line || "?"}`
  )).join( "\n" ) + "\n" : "";
const fsExternalDependencies = ( aResult ) => aResult.vaExternalDependency.length
  ? "\nExternal dependency evidence\n" + aResult.vaExternalDependency.map(( aEvidence ) => (
    `  ${aEvidence.path}:${aEvidence.nLine || "?"}  ${aEvidence.sSpecifier}`
    + ` (${aEvidence.sExternalKind}) [${aEvidence.module_ids.join( ", " )}]`
  )).join( "\n" ) + "\n" : "";
const fsReviewedExternalDependencies = ( aResult ) => aResult.vaReviewedExternalDependency.length
  ? "\nReviewed runtime extension boundaries\n"
    + aResult.vaReviewedExternalDependency.map(( aEvidence ) => (
      `  ${aEvidence.path}:${aEvidence.line || "?"}  ${aEvidence.specifier || "<computed>"}`
      + ` [${aEvidence.module_ids.join( ", " )}] — ${aEvidence.rationale}`
    )).join( "\n" ) + "\n" : "";
// @implements s-ace983
// @implements s-887d80
// @implements s-b4559b
// @implements s-6g7x4u
// @implements s-4z8c1m
// @implements s-5a1772
// @implements s-4z8c1n
// @implements s-b02258
// @implements s-c3r9vt
// @implements s-v7qc2x
// @implements s-a9m6k3
// @implements s-4j5n8q
// @implements s-k7m2v9
// @implements s-w8q3m1
// @implements s-a8q3n6
// @implements s-mv1cre
// @implements s-c3r9vt
// @implements s-a3bc17
// @tested-by #ut-mvld07
// @tested-by #ut-meri1m
// @tested-by #ut-buyvi5
// @tested-by #ut-gpr017
// #im-9a315c43
const fsProjectDependencies = ( aResult ) => aResult.vaProjectDependency?.length
  ? "\nChild-project module dependencies\n" + aResult.vaProjectDependency.map(( aEdge ) => (
    `  ${aEdge.from_project_id || "<parent>"}/${aEdge.from} -> `
      + `${aEdge.to_project_id}/${aEdge.to || "implicit whole-project module"}`
      + `  ${aEdge.path}:${aEdge.line || "?"}`
  )).join( "\n" ) + "\n" : "";
const fsChildValidation = ( aResult ) => aResult.vaChildValidation?.length
  ? "\nChild project validation\n" + aResult.vaChildValidation.map(( aChild ) => (
    `  ${aChild.project_id} ${aChild.path}: ${aChild.status}`
      + ( aChild.problem ? ` — ${aChild.problem}` : "" )
  )).join( "\n" ) + "\n" : "";
const fzMain = ( vsArg, sRoot, fWrite, fWriteErr ) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage ); return 0;
  }
  if( vsArg.length ){
    ( fWriteErr || fWrite )( sUsage ); return 2;
  }
  const aRead = faReadActiveModuleMap( sRoot );
  if( aRead.sProblem ){
    ( fWriteErr || fWrite )( `validate-modules: ${aRead.sProblem}\n` );
    return 1;
  }
  const aContext = faContextModel( sRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )(
      "validate-modules: " + aContext.sProblem + "\n"
    );
    return 2;
  }
  const aResult = faValidateModuleMap( aContext.aModel, aRead.aMap, {
    sRoot, bImplicitWholeProject: aRead.bMissing
  });
  const vaLine = aResult.vaIssue.map( fsModuleValidationIssue );
  const sStatus = aResult.bValid
    ? aResult.bImplicitWholeProject
      ? "Module validation: valid (implicit whole-project module)\n"
      : "Module map: valid\n"
    : `Module validation: invalid (${aResult.vaIssue.length} findings)\n`;
  const sRecommendation = aResult.bImplicitWholeProject
    ? "Recommendation: run concord propose-modules --prompt to define semantic modules.\n"
    : "";
  fWrite( sStatus + sRecommendation + ( vaLine.length ? vaLine.join( "\n" ) + "\n" : "" )
    + fsUnassigned( aResult ) + fsDependencies( aResult )
    + fsExternalDependencies( aResult )
    + fsReviewedExternalDependencies( aResult )
    + fsProjectDependencies( aResult )
    + fsChildValidation( aResult ));
  return aResult.bValid ? 0 : 1;
};

module.exports = { fzMain, sUsage, fsProjectDependencies, fsChildValidation };
