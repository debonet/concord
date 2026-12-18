"use strict";

const { faModel } = require( "./relationship-index.js" );
const {
  fsGatePassFooter, fsGateRefusalFooter
} = require( "./gate-footer-rendering.js" );
const { faInputForReader } = require( "./project-source-assembly.js" );
const { fsCompletenessLine } = require( "./diagnostic-completeness.js" );
const { faCreateAnalysis } = require( "./relationship-analysis.js" );
const { fbInScope } = require( "./path-scope.js" );
const { faStatements, faStatementsScoped } = require(
  "./statement-finding-analysis.js"
);
const { faUnlinkedForCalls } = require( "./test-proof-resolution.js" );
const { faOwnership, faOwnershipScoped } = require(
  "./test-owner-analysis.js"
);
const {
  fasIdStmtForSpec, fasPathNaming, fasPathLinking
} = require( "./test-owner-path-analysis.js" );
const { fbCompleteSpec } = require( "./specification-analysis.js" );
const { faCreateObservationAnalysis } = require(
  "../../module-a8976e5bcf0afaf4/scripts/observation-analysis.js"
);
const { faObservations } = require( "../../module-a8976e5bcf0afaf4/scripts/observations.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "./specification-link-policy.js"
);
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "./artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "./source-text-utilities.js"
);
const { fsTypeLine } = require( "./artifact-reference-syntax.js" );
const { fRunPhase } = require( "./command-timing.js" );
const { faCreateLanguageRegistry } = require( "../../module-4a54c738331d3656/scripts/language-registry.js" );
const { faAnalysis, faMapForModel } = faCreateAnalysis({
  faOwnership,
  faStatements,
  fasIdStmtForSpec,
  fasPathNaming,
  fasPathLinking,
  faStatementsScoped,
  faOwnershipScoped,
  fbCompleteSpec,
  faUnlinkedForCalls,
  fbInScope,
  faObsLists: faCreateObservationAnalysis({
    faObservations,
    fvsKindForLines,
    fvaBlockForKind,
    fvtSpanForText,
    fbInSpan,
    fvnLineStart,
    fnLineAt,
    fsWords,
    fsTypeLine,
    fbLegacySpecificationLinkHashes,
    fvsClassForFile: faCreateLanguageRegistry({}).fvsClassForFile
  }).faObsLists
});
const { faValidationPolicy } = require( "./validation-policy.js" );
const { faSpecificationIntegrity, sFile: sIntegrityFile } = require( "./specification-integrity.js" );
const { faMotiveIntegrity, sFile: sMotiveIntegrityFile } = require( "./motive-integrity.js" );
const {
  faReadActiveModuleMap, faValidateModuleMap, fsModuleValidationIssue
} = require( "./module-validation.js" );
const { faReportComposition } = require(
  "./diagnostic-report-composition.js"
);
const aReport = faReportComposition();
const { fbAlways, vaListFence, vtListRefusing } = aReport;
const { fsPlace, fsRegion, fsLineForObsoleteSpec } = aReport;
const sUsage = "usage: concord validate [--allow-file-wide] [--allow-uncovered-code]\n"
  + "       concord validate --changed <tag-or-file> [<tag-or-file> ...]\n";

const { fvsLineGate, fvsLineStrictGate } = faValidationPolicy({
  fsPlace, fsRegion, fsLineForObsoleteSpec,
  vtListRefusing, vaListFence, fbAlways
});

// @implements s-2bfaga
// @implements s-bpou6q
// @implements s-ofpack
// @implements s-91be28
// @implements s-oivfjt
// @implements s-e1w4a9
// @implements s-mig033
// @implements s-mig034
// @implements s-5558fm
// @implements s-rkd937
// @implements s-o2x8cs
// @implements s-r3wxe7
// @implements s-rrsxdk
// @implements s-31sdut
// @implements s-x77vur
// @implements s-49a72f
// @implements s-38385c
// @implements s-5ad7c1
// @implements s-xidan2
// @implements s-xidan2
// @tested-by #ut-llxv7r
// @tested-by #ut-8udpz7
// @tested-by #ut-pvfrnf
// @tested-by #ut-posk1b
// @tested-by #ut-bqijem
// @tested-by #it-3vgho2
// @tested-by #ut-4k3p9d
// @tested-by #ut-86m1ki
// @tested-by #ut-mantfy
// @implements s-xcy77w
// @implements s-1wdy1l
// @tested-by #ut-j022ab
// @tested-by #it-2xqbvl
// #im-34e54882
const fzGate = ( reader, fWrite, aOptions = {} ) => {
  const aModel = aOptions.aModel
    || faModel( faInputForReader( reader, reader.fvaSpec()));
  const aAnalysis = fRunPhase( "analysis", () => faAnalysis( aModel ));
  const aMap = fRunPhase( "analysis", () =>
    faMapForModel( aModel, aAnalysis, undefined )
  );
  const { aIntegrity, aMotiveIntegrity, vaModuleIssue } = fRunPhase(
    "integrity and module validation", () => {
      const aSpecIntegrity = faSpecificationIntegrity( reader.sDirRoot, aModel );
      const aMotiveHashIntegrity = faMotiveIntegrity( reader.sDirRoot, aModel );
      const aModuleRead = faReadActiveModuleMap( reader.sDirRoot );
      const vaModule = aModuleRead.sProblem
        ? [{ sProblem: aModuleRead.sProblem }]
        : aModuleRead.aMap
          ? faValidateModuleMap( aModel, aModuleRead.aMap ).vaIssue
          : [];
      return {
        aIntegrity: aSpecIntegrity,
        aMotiveIntegrity: aMotiveHashIntegrity,
        vaModuleIssue: vaModule
      };
    }
  );
  const vaCompleteMap = fRunPhase( "validation", () => aModel.vaSpecParsed
    .filter(( aSpec ) => aSpec.bComplete )
    .map(( aSpec ) => faMapForModel( aModel, aAnalysis, aSpec.sPath ))
  );
  // @implements s-nktt4y
  // @tested-by #it-h48st6
  // @tested-by #it-bc585l
  // @tested-by #ut-y6kb3t
  // #im-f1f8d1a0
  const { vsLineRefusing, vaStrict } = fRunPhase( "validation", () => ({
    vsLineRefusing: fvsLineGate( aMap, vaCompleteMap ),
    vaStrict: aOptions.bStrict ? fvsLineStrictGate( aMap, aOptions ) : []
  }));
  const vaIntegrityProblem = aIntegrity.sProblem === null
    ? aIntegrity.vaProblem
    : [{ sProblem: aIntegrity.sProblem }];
  const vsLineIntegrity = vaIntegrityProblem.map(( aEntry ) => (
    `(46) ${aEntry.sPath
      ? aEntry.sPath + ":" + aEntry.nLine
      : sIntegrityFile}  ${aEntry.sProblem}; run concord remap`
  ));
  const vaMotiveProblem = aMotiveIntegrity.sProblem === null
    ? aMotiveIntegrity.vaProblem : [{ sProblem: aMotiveIntegrity.sProblem }];
  const vsLineMotiveIntegrity = vaMotiveProblem.map(( aEntry ) => (
    `(46) ${aEntry.sPath
      ? aEntry.sPath + ":" + aEntry.nLine
      : sMotiveIntegrityFile}  ${aEntry.sProblem}; run concord remap`
  ));
  const vsLineModule = vaModuleIssue.map(( aEntry ) => aEntry.sProblem
    ? `(66) ${aEntry.sProblem}` : fsModuleValidationIssue( aEntry ));
  const vsLine = vsLineRefusing.concat(
    vsLineIntegrity, vsLineMotiveIntegrity, vsLineModule,
    vaStrict.map(( aEntry ) => aEntry.sLine )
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
    + vsLineModule.length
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
