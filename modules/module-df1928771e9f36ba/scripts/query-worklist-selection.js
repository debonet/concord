"use strict";

const faQueryWorklistSelectionOperations = ( a ) => {
  const { fsPathClean, fvaCheckRecordable, fsDateReset } = a;

  // @implements s-z7gbzu
  // #im-377d3868
  // @tested-by #ut-1xb75m
  const fbCheckInWork = ( aModel, aCheck, vsWork ) => aModel.aLines.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aCheck.aMarker.sId )
    .some(( aRef ) => [ aRef.sPath, aRef.sPathCode ].some(( sPath ) => (
      sPath !== undefined && vsWork.includes( fsPathClean( sPath ))
    )));

  // @implements s-97jgxt
  // #im-afb27b9b
  // @tested-by #ut-ngxr6r
  const fzCompareWorklist = ( aA, aB ) => (
    Number( aB.bWork ) - Number( aA.bWork )
    || aA.sDateReset.localeCompare( aB.sDateReset )
    || aA.sPath.localeCompare( aB.sPath )
    || aA.aMarker.nLine - aB.aMarker.nLine
  );

  // @implements s-ikjpbw
  // @implements s-z7gbzu
  // @implements s-97jgxt
  // #im-aa908bce
  // @tested-by #it-x5zo05
  // @tested-by #it-pusi5e
  // @tested-by #ut-tqf36c
  const fvaCheckWorklist = ( aModel, vsWork ) => fvaCheckRecordable( aModel )
    .filter(( aCheck ) => (
      aCheck.sStatus === "unchecked" || aCheck.sStatus === "stale"
    ))
    .map(( aCheck ) => ({
      ...aCheck,
      bWork: fbCheckInWork( aModel, aCheck, vsWork ),
      sDateReset: fsDateReset( aCheck )
    }))
    .sort( fzCompareWorklist );

  // @implements s-z7gbzu
  // #im-f32c724d
  // @tested-by #it-pusi5e
  // @tested-by #ut-x72xja
  const fvsWorkForText = ( sText ) => sText.split( "\n" )
    .map(( sLine ) => sLine.trim())
    .filter( Boolean )
    .map( fsPathClean );

  return { fbCheckInWork, fzCompareWorklist, fvaCheckWorklist, fvsWorkForText };
};

module.exports = { faQueryWorklistSelectionOperations };
