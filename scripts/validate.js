"use strict";

const aIndex = require( "./spec-map-index.js" );
const {
  faInputForReader,
  fsCompletenessLine, fsGatePassFooter, fsGateRefusalFooter
} = require( "./spec-map-index.js" );
const { faCreateAnalysis } = require( "./spec-map-analysis.js" );
const { faAnalysis, faMapForModel } = faCreateAnalysis( aIndex );
const { faRecommendations, faState, fvaGateEntry } = require( "./modularization.js" );
const { faValidationPolicy } = require( "./spec-map-validation.js" );
const { faSpecificationIntegrity, sFile: sIntegrityFile } = require( "./specification-integrity.js" );
const { faReportComposition } = require(
  "./spec-map-report-composition.js"
);
const aReport = faReportComposition();
const { fbAlways, vaListFence, vtListRefusing } = aReport;
const { fsPlace, fsRegion, fsLineForObsoleteSpec } = aReport;
const sUsage = "usage: concord validate [--allow-file-wide] [--allow-uncovered-code]\n";

const { fvsLineGate, fvsLineStrictGate } = faValidationPolicy({
  fsPlace, fsRegion, fsLineForObsoleteSpec, fvaGateEntry,
  vtListRefusing, vaListFence, fbAlways
});

// @implements s-2bfaga
// @implements s-bpou6q
// @implements s-ofpack
// @implements s-91be28
// @implements s-oivfjt
// @implements s-e1w4a9
// @implements s-5558fm
// @implements s-rkd937
// @implements s-31sdut
// @implements s-x77vur
// #im-34e54882
// @tested-by #ut-llxv7r
// @tested-by #ut-pvfrnf
// @tested-by #ut-posk1b
// @tested-by #ut-pvfrnf
// @tested-by #it-3vgho2
// @tested-by #ut-4k3p9d
const fzGate = ( reader, fWrite, aOptions = {} ) => {
  const aModel = require( "./spec-map-index.js" ).faModel(
    faInputForReader( reader, reader.fvaSpec())
  );
  const aAnalysis = faAnalysis( aModel );
  const aMap = faMapForModel( aModel, aAnalysis, undefined );
  const aIntegrity = faSpecificationIntegrity( reader.sDirRoot, aModel );
  // @implements s-nktt4y
  // #im-f1f8d1a0
  // @tested-by #it-h48st6
  // @tested-by #it-bc585l
  // @tested-by #ut-y6kb3t
  const vsLineRefusing = fvsLineGate(
    aMap,
    aModel.vaSpecParsed
      .filter(( aSpec ) => aSpec.bComplete )
      .map(( aSpec ) => faMapForModel( aModel, aAnalysis, aSpec.sPath ))
  );
  const vaStrict = aOptions.bStrict
    ? (() => {
      const aModularization = faState(
        reader.sDirRoot, faRecommendations( aModel ), {
          aModel,
          vsIntentDir: reader.fvsDirExpanded( reader.aConfig.dirs_intents || [])
        }
      );
      return fvsLineStrictGate( aMap, {
        ...aOptions,
        vaModularizationOpen: aModularization.vaOpen,
        sModularizationProblem: aModularization.sProblem
      });
    })()
    : [];
  const vaIntegrityProblem = aIntegrity.sProblem === null
    ? aIntegrity.vaProblem
    : [{ sProblem: aIntegrity.sProblem }];
  const vsLineIntegrity = vaIntegrityProblem.map(( aEntry ) => (
    `(46) ${aEntry.sPath
      ? aEntry.sPath + ":" + aEntry.nLine
      : sIntegrityFile}  ${aEntry.sProblem}; run concord remap`
  ));
  const vsLine = vsLineRefusing.concat(
    vsLineIntegrity, vaStrict.map(( aEntry ) => aEntry.sLine )
  )
    .sort(( sA, sB ) => {
      const nA = Number( sA.slice( 1, sA.indexOf( ")" )));
      const nB = Number( sB.slice( 1, sB.indexOf( ")" )));
      const sPathA = sA.match( /^\(\d+\) ([^:]+)/ )?.[ 1 ] || "";
      const sPathB = sB.match( /^\(\d+\) ([^:]+)/ )?.[ 1 ] || "";
      const nLineA = Number( sA.match( /^\(\d+\) [^:]+:(\d+)/ )?.[ 1 ] || 0 );
      const nLineB = Number( sB.match( /^\(\d+\) [^:]+:(\d+)/ )?.[ 1 ] || 0 );
      return nA - nB || sPathA.localeCompare( sPathB ) || nLineA - nLineB;
    });
  const cRefusing = vsLineRefusing.length + vsLineIntegrity.length
    + vaStrict.filter(( aEntry ) => aEntry.bRefuses ).length;
  fWrite( vsLine.concat(
    aOptions.bStrict ? [ fsCompletenessLine( aModel, aMap, reader ) ] : [],
    [ cRefusing === 0 ? fsGatePassFooter() : fsGateRefusalFooter( cRefusing ) ]
  ).join( "\n" ) + "\n" );
  return cRefusing === 0 ? 0 : 1;
};

const fzMain = ( ...vaArg ) => require( "./validate-command.js" ).fzMain(
  ...vaArg
);

module.exports = { fzMain, fzGate, fvsLineStrictGate, sUsage };
