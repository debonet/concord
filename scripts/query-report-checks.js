"use strict";

const faCheckOperations = ({ aIndex, aReport }) => {
  const { fsIdShown, fsSectionProblem, fvsLineGrouped } = aReport;
  // @implements s-w0n91e
  // #im-ab5a04c2
  // @tested-by #ut-0se9p8
  // @tested-by #ut-kb5a7c
  const fvsLineForCheck = ( aCheck ) => [
    "  " + aCheck.aMarker.nLine + "  " + fsIdShown( aCheck.aMarker )
    + "  " + aCheck.sStatus + "  "
    + ( aCheck.aRecordLast === null ? "-" : aCheck.aRecordLast.sDate )
    + "  Do: " + aCheck.sDo + "  Look for: " + aCheck.sLook
  ];
  // @implements s-xsbw7s
  // @implements s-rypq7c
  // #im-24d9ed42
  // @tested-by #ut-j9l043
  const fsInteractive = ( aModel ) => {
    const vaCheck = aModel.aLines.vaCheck.map(( aCheck ) => ({
      ...aCheck, sPath: aCheck.aMarker.sPath
    }));
    return fvsLineGrouped( vaCheck, fvsLineForCheck )
      .concat([
        "Interactive checks: "
        + vaCheck.filter(( aCheck ) => aCheck.sStatus === "passed" ).length
        + " passed of " + vaCheck.length,
        fsSectionProblem( aIndex.fvaProblemForChecks( vaCheck ))
      ]).join( "\n" ) + "\n";
  };

  return { fsInteractive, fvsLineForCheck };
};

module.exports = { faCheckOperations };
