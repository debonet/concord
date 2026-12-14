"use strict";

// @implements s-4q8m2v
// @implements s-7v1c5p
// @implements s-l3t1bu
// @implements s-4w8ezi
// @implements s-v7zzs5
// @tested-by #ut-d7vib1
// @tested-by #ut-c6p9x2
// @tested-by #ut-84p8og
// @tested-by #ut-z8k31n
// #im-891f1605
const fvaNoUnitCoverage = ( aModel, aLines ) => aLines.vaImplements.filter(( aImpl ) => {
  const sPathCode = aImpl.sPathCode || aImpl.sPath;
  return !aLines.vaTestedBy.some(( aRef ) => {
    if( aRef.bLegacyTestFile || aRef.bLegacyTestUnit
      || aRef.sTestUnitId === null
      || ( aRef.sPathCode || aRef.sPath ) !== sPathCode
      || aRef.nSourceStartLine >= aImpl.nSourceEndLine
      || aRef.nSourceEndLine <= aImpl.nSourceStartLine
    ){ return false;}
    const aTest = aModel.vaTestParsed.find(( aEntry ) => (
      aEntry.sPath === aRef.sTestPath
    ));
    return aTest !== undefined && aTest.vaCall.some(( aCall ) => (
      aCall.sUnitId === aRef.sTestUnitId
      && aCall.sTestKind === "unit"
      && aCall.vaStmt.some(( aStmt ) => aStmt.sId === aImpl.sId )
    ));
  });
});

module.exports = { fvaNoUnitCoverage };
