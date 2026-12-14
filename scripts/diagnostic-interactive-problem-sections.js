"use strict";

// @implements s-s8an6z
// @tested-by #it-c0gq7z
// @tested-by #ut-ybkre3
// #im-ea8e4d05
const fsLineForProblem = ( aProblem, fsLineForMarker ) => {
  const sNote = typeof aProblem.aRecord.sNote === "string"
    ? aProblem.aRecord.sNote : "";
  return fsLineForMarker( aProblem.aMarker ) + "  "
    + aProblem.aRecord.sVerdict + "  " + aProblem.aRecord.sDate
    + ( sNote === "" ? "" : "  " + sNote );
};

// @implements s-s8an6z
// #im-6bbf1076
// @tested-by #it-c0gq7z
// @tested-by #ut-jus78v
const fsSectionProblem = ( vaProblem, fsLineForMarker, fsSection ) => fsSection(
  "interactive checks with an open problem",
  vaProblem.map(( aProblem ) => fsLineForProblem( aProblem, fsLineForMarker ))
);

const sTitleNoCode = "interactive checks with no implementation link";
const sTitleProblem = "interactive checks with an open problem";

module.exports = { fsLineForProblem, fsSectionProblem, sTitleNoCode, sTitleProblem };
