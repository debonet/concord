"use strict";

const faCreateAnalysis = ( a ) => {
  const {
    faOwnership, faStatements, fasIdStmtForSpec, fasPathNaming, fasPathLinking,
    faStatementsScoped, faOwnershipScoped, fbCompleteSpec, faUnlinkedForCalls,
    fbInScope, faObsLists
  } = a;

const faAnalysis = ( aModel ) => ({
  aOwnership: faOwnership(
    aModel.vaTestParsed,
    new Set( aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath ))
  ),
  aStmtList: faStatements( aModel )
});

// @implements s-bxs0rr
// #im-da1f79ef
// @tested-by #ut-qkfw46
const faMapForModel = ( aModel, aAnalysis, sPathSpec ) => {
  const vaTestParsed = aModel.vaTestParsed;
  const asIdStmt = sPathSpec === undefined
    ? null
    : fasIdStmtForSpec( aModel, sPathSpec );
  const asPathOwnScope = sPathSpec === undefined
    ? null
    : new Set([
      ...fasPathNaming( vaTestParsed, sPathSpec ),
      ...fasPathLinking( aModel.vaLinkAny, asIdStmt )
    ]);
  const aStmtList = faStatementsScoped(
    aAnalysis.aStmtList,
    sPathSpec === undefined
      ? null
      : { sPathSpec, asIdStmt, asPathTest: asPathOwnScope },
    aModel
  );
  return {
    ...faOwnershipScoped( aAnalysis.aOwnership, asPathOwnScope ),
    ...aStmtList,
    vaFileWide: aModel.aLines.vaCodeRef.filter(( aRef ) => (
      aRef.sReason === null && aRef.bFileWide
        && ( asIdStmt === null || asIdStmt.has( aRef.sId ))
    )),
    bScoped: sPathSpec !== undefined,
    bComplete: fbCompleteSpec( aModel, sPathSpec ),
    ...faUnlinkedForCalls(
      aModel.vaCallTest.filter(( aCall ) => fbInScope( asPathOwnScope, aCall ))
    ),
    ...faObsLists( aModel, aAnalysis, sPathSpec )
  };
};
  return { faAnalysis, faMapForModel };
};

module.exports = { faCreateAnalysis };
