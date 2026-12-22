"use strict";

const { fsWords } = require( "../artifact-model/scripts/source-text-utilities.js" );

// @implements s-u2lhta
// @implements s-8q4m2v
// #im-ccb7ee05
// @tested-by #ut-5ty0oh
const faIncomplete = ( sPath, nLine, sWhat ) => ({
  sPath, nLine, sLine: sPath + ":" + nLine + "  " + sWhat
});

// @implements s-ns2gme
// @implements s-8usccv
// @implements s-u2lhta
// @implements s-l9g0ah
// @implements s-9k2m6d
// #im-727acc63
// @tested-by #it-brbxfb
// @tested-by #it-fsbn7r
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-vi6hip
const fvaUnprovingForSpec = ( aModel, aSpec ) => aModel.vaCallTest
  .filter(( aCall ) => aCall.asOwner.has( aSpec.sPath ))
  .filter(( aCall ) => !aCall.vaStmtCounted.some(( aStmt ) => (
    aStmt.sPath === aSpec.sPath
  )))
  .map(( aCall ) => faIncomplete(
    aCall.sPath, aCall.nLine + 1, "proves nothing: " + aCall.sName
  ));

// @implements s-u2lhta
// @implements s-9k2m6d
// #im-b97371a4
// @tested-by #ut-srkkqm
const fvaIncompleteForSpec = ( aModel, aSpec ) => (
  aSpec.vaUnmarked
    .map(( aEntry ) => faIncomplete(
      aEntry.sPath, aEntry.nLine, "unmarked: " + aEntry.sWords
    ))
    .concat( fvaPlaceholderForMarker( aSpec.vaMarker ).map(( aMarker ) => (
      faIncomplete(
        aMarker.sPath, aMarker.nLine,
        "placeholder: " + fsWords( aMarker.sText )
      )
    )))
    .concat( fvaUnprovingForSpec( aModel, aSpec ))
);

// @implements s-ar1i87
// @implements s-9f3c6a
// #im-776efd00
// @tested-by #it-yhdny5
// @tested-by #ut-mwiyvs
const fvaPlaceholderForMarker = ( vaMarker ) => vaMarker.filter(( aMarker ) => (
  aMarker.bPlaceholder && !aMarker.bMalformed
));

// @implements s-erendz
// @implements s-xuw25u
// @implements s-5x1m8q
// #im-9505c0f6
// @tested-by #ut-ozrehr
const fvaIncompleteForTypes = ( aTypes, sPathSpec ) => (
  aTypes.vaUnused
    .filter(( aEntry ) => aEntry.sPath === sPathSpec)
    .map(( aEntry ) => faIncomplete(
      aEntry.aMarker.sPath, aEntry.aMarker.nLine,
      "unused definition: " + aEntry.sTerm
    ))
    .concat( aTypes.vaUnderived
      .filter(( aMarker ) => aMarker.sPath === sPathSpec)
      .map(( aMarker ) => faIncomplete(
        aMarker.sPath, aMarker.nLine,
        "underived motive: " + fsWords( aMarker.sText )
      )))
);

// @implements s-3d9e99
// #im-8218bd31
// @tested-by #ut-7p9k2q
const fbCompleteSpec = ( aModel, sPathSpec ) => aModel.vaSpecParsed.some((
  aSpec
) => aSpec.sPath === sPathSpec && aSpec.bComplete );

module.exports = {
  faIncomplete,
  fvaUnprovingForSpec,
  fvaIncompleteForSpec,
  fvaPlaceholderForMarker,
  fvaIncompleteForTypes,
  fbCompleteSpec
};
