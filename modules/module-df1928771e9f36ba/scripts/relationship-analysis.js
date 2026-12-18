"use strict";

const { fvaLegacyTestUnitForScope } = require(
  "./legacy-test-unit-scope.js"
);

// @implements s-4f83ad
// @implements s-9dx04f
// @implements s-q8n4cz
// @tested-by #it-0q7z9j
// @tested-by #ut-4cy8n9
// #im-a79311fa
const faCreateAnalysis = ( a ) => {
  const {
    faOwnership, faStatements, fasIdStmtForSpec, fasPathNaming, fasPathLinking,
    faStatementsScoped, faOwnershipScoped, fbCompleteSpec, faUnlinkedForCalls,
    fbInScope, faObsLists
  } = a;

  // @implements s-6jnd02
  // @implements s-bidtiq
  // @implements s-cf834b
  // @tested-by #it-3d9k4p
  // @tested-by #ut-r25m6b
  // #im-563c747f
  const faAnalysis = ( aModel ) => ({
    aOwnership: faOwnership(
      aModel.vaTestParsed,
      new Set( aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath ))
    ),
    aStmtList: faStatements( aModel )
  });

  // @implements s-6jnd02
  // @implements s-cf834b
  // @implements s-a3fn9p
  // @tested-by #ut-ihdxlr
  // #im-da1f79ef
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
