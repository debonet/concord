"use strict";

// @implements s-4d7ac2
// @implements s-4d7ac3
// @tested-by #ut-hchck1
// #im-7f6b4c2d
const fvaLineForManualChecks = ( aModel ) => {
  const vaCheck = aModel.aLines.vaCheck;
  if( vaCheck.length === 0 ){
    return [{ sLine: "(29) interactive checks: none", bRefuses: false }];
  }
  return vaCheck.map(( aCheck ) => ({
    sLine: `(29) ${aCheck.aMarker.sPath}:${aCheck.aMarker.nLine}  `
      + `#${aCheck.aMarker.sId} is ${aCheck.sStatus}`
      + ( aCheck.sStatus === "passed" ? "" : "; record a current pass "
        + "with concord query --pass <id> --note <evidence>" ),
    bRefuses: aCheck.sStatus !== "passed"
  }));
};

module.exports = { fvaLineForManualChecks };
