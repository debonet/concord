"use strict";

const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const {
  fsGatePassFooter, fsGateRefusalFooter
} = require( "./gate-footer-rendering.js" );
const { faInputForReader } = require( "../../project-index/scripts/project-source-assembly.js" );
const { faCreateAnalysis } = require( "./relationship-analysis.js" );
const { fbInScope } = require( "./path-scope.js" );
const { faStatements, faStatementsScoped } = require(
  "./statement-finding-analysis.js"
);
const { faUnlinkedForCalls } = require( "../../project-index/scripts/test-proof-resolution.js" );
const { faOwnership, faOwnershipScoped } = require(
  "../../project-index/scripts/test-owner-analysis.js"
);
const {
  fasIdStmtForSpec, fasPathNaming, fasPathLinking
} = require( "./test-owner-path-analysis.js" );
const { fbCompleteSpec } = require( "./specification-analysis.js" );
const { faCreateObservationAnalysis } = require(
  "../../observations/scripts/observation-analysis.js"
);
const { faObservations } = require( "../../observations/scripts/observations.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { fRunPhase } = require( "./command-timing.js" );
const { faCreateLanguageRegistry } = require( "../../language-readers/scripts/language-registry.js" );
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
const { fvaRuntimeCoverageFinding } = require(
  "./validation-runtime-coverage.js"
);
const { fvaLineForManualChecks } = require(
  "./validation-manual-evidence.js"
);
const { fsSemanticReviewStatus } = require(
  "./validation-semantic-review.js"
);
const { faReportComposition } = require(
  "./diagnostic-report-composition.js"
);
const aReport = faReportComposition();
const { fbAlways, vaListFence, vtListRefusing } = aReport;
const { fsPlace, fsRegion, fsLineForObsoleteSpec } = aReport;
const sUsage = "usage: concord validate [--help]\n"
  + "       concord validate --full\n"
  + "       concord validate --changed <tag-or-file> [<tag-or-file> ...]\n"
  + "       concord validate --dirty\n";

const { fvsLineGate, fvsLineStrictGate } = faValidationPolicy({
  fsPlace, fsRegion, fsLineForObsoleteSpec,
  vtListRefusing, vaListFence, fbAlways
});

// @implements s-x8c3qf
// @tested-by #ut-z9v4qm
// #im-f1f8d1a0
const fbAffectedValidationLine = ( sLine, aState ) => {
  if( !aState || aState.sFallback ){ return true; }
  const asPath = new Set( aState.vaPath || [] );
  const asTag = new Set( aState.vaAffected || [] );
  ( aState.vaAffected || []).forEach(( sTag ) => {
    try{
      const aRecord = JSON.parse( aState.aCurrent?.records?.[ sTag ] || "null" );
      if( aRecord?.path ){ asPath.add( aRecord.path ); }
    } catch{}
  });
  if( Array.from( asTag ).some(( sTag ) => sLine.includes( sTag ))){ return true; }
  if( Array.from( asPath ).some(( sPath ) => sLine.includes( sPath + ":" ))){ return true; }
  return /^\((?:46|66|67)\)\s/u.test( sLine );
};

// @implements s-6e627b
// @implements s-b4ace0
// @implements s-6bd66f
// @implements s-0efd39
// @implements s-bnd006
// @implements s-211529
// @implements s-ofpack
// @implements s-91be28
// @implements s-4z8c1p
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
// @implements s-d37738
// @implements s-4z8c1q
// @implements s-c86db3
// @implements s-c05bac
// @implements s-047d34
// @implements s-4b757c
// @implements s-742401
// @implements s-nktt4y
// @implements s-6g7x4u
// @tested-by #ut-llxv7r
// @tested-by #ut-8udpz7
// @tested-by #ut-pvfrnf
// @tested-by #ut-posk1b
// @tested-by #ut-bqijem
// @tested-by #it-3vgho2
// @tested-by #ut-4k3p9d
// @tested-by #ut-86m1ki
// @tested-by #ut-mantfy
// @tested-by #ut-vldg01
// @tested-by #ut-86m1ki
// @tested-by #it-h48st6
// @tested-by #it-bc585l
// @tested-by #ut-y6kb3t
// @implements s-bnd005
// @tested-by #ut-bnd003
// @tested-by #it-2xqbvl
// #im-34e54882
const fzGate = ( reader, fWrite, aOptions = {} ) => {
  const fRunPhaseCurrent = aOptions.fRunPhase || fRunPhase;
  const aModel = aOptions.aModel
    || faModel( faInputForReader( reader, reader.fvaSpec()));
  const aAnalysis = fRunPhaseCurrent( "analysis", () => faAnalysis( aModel ));
  const aMap = fRunPhaseCurrent( "analysis", () =>
    faMapForModel( aModel, aAnalysis, undefined )
  );
  const { aIntegrity, aMotiveIntegrity, vaModuleIssue, vaChildValidation,
    bImplicitWholeProject } = fRunPhaseCurrent(
    "integrity and module validation", () => {
      const aSpecIntegrity = faSpecificationIntegrity( reader.sDirRoot, aModel );
      const aMotiveHashIntegrity = faMotiveIntegrity( reader.sDirRoot, aModel );
      if( Array.isArray( aOptions.vaModuleIssue )){
        return {
          aIntegrity: aSpecIntegrity,
          aMotiveIntegrity: aMotiveHashIntegrity,
          vaModuleIssue: aOptions.vaModuleIssue,
          vaChildValidation: []
        };
      }
      const aModuleRead = faReadActiveModuleMap( reader.sDirRoot );
      const aModule = aModuleRead.sProblem
        ? [{ sProblem: aModuleRead.sProblem }]
        : faValidateModuleMap( aModel, aModuleRead.aMap, {
          sRoot: reader.sDirRoot,
          bImplicitWholeProject: aModuleRead.bMissing
        });
      return {
        aIntegrity: aSpecIntegrity,
        aMotiveIntegrity: aMotiveHashIntegrity,
        vaModuleIssue: Array.isArray( aModule ) ? aModule : aModule.vaIssue,
        vaChildValidation: Array.isArray( aModule ) ? [] : aModule.vaChildValidation,
        bImplicitWholeProject: !Array.isArray( aModule ) && aModule.bImplicitWholeProject
      };
    }
  );
  const vaCompleteMap = fRunPhaseCurrent( "validation", () => aModel.vaSpecParsed
    .filter(( aSpec ) => aSpec.bComplete )
    .map(( aSpec ) => faMapForModel( aModel, aAnalysis, aSpec.sPath ))
  );
  const fAffectedLine = ( sLine ) => fbAffectedValidationLine(
    sLine, aOptions.aIncrementalState
  );
  const { vsLineRefusing, vaStrict } = fRunPhaseCurrent( "validation", () => {
    const vsLine = fvsLineGate( aMap, vaCompleteMap );
    const vaStrictLine = aOptions.bStrict ? fvsLineStrictGate( aMap, aOptions ) : [];
    return {
      vsLineRefusing: vsLine.filter( fAffectedLine ),
      vaStrict: vaStrictLine.filter(( aEntry ) => fAffectedLine( aEntry.sLine ))
    };
  });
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
  const vsLineChild = ( vaChildValidation || []).map(( aChild ) => (
    `Child project ${aChild.project_id} at ${aChild.path}: ${aChild.status}`
      + ( aChild.problem ? ` — ${aChild.problem}` : "" )
  ));
  const fvaCoverageFinding = aOptions.fvaRuntimeCoverageFinding
    || fvaRuntimeCoverageFinding;
  const vsLineCoverage = fRunPhaseCurrent( "runtime coverage validation", () => (
    fvaCoverageFinding( reader.sDirRoot, reader, {
      aIncrementalState: aOptions.aIncrementalState
    })
      .map(( sProblem ) => `(67) ${sProblem}`)
  ));
  const vsDirSpecs = reader.fvsDirExpanded(
    reader.aConfig?.dirs_specs || [ "specs" ]
  ).map(( sPath ) => sPath.replace( /\\/g, "/" ));
  const vsLineSpecIncomplete = aModel.vaSpecParsed
    .filter(( aSpec ) => vsDirSpecs.some(( sDir ) => (
      aSpec.sPath === sDir || aSpec.sPath.startsWith( sDir.replace( /\/$/u, "" ) + "/" )
    )))
    .filter(( aSpec ) => !aSpec.bComplete)
    .map(( aSpec ) => `(10) ${aSpec.sPath}:1  specification is incomplete; `
      + "add and resolve its statement ids, then mark Statement ids: complete" )
    .filter( fAffectedLine );
  const vaManual = fvaLineForManualChecks( aModel );
  const vsLineManual = vaManual.map(( aEntry ) => aEntry.sLine);
  const sSemanticReview = fsSemanticReviewStatus( reader.sDirRoot );
  const vsLine = vsLineRefusing.concat(
    vsLineIntegrity, vsLineMotiveIntegrity, vsLineModule, vsLineCoverage,
    vsLineSpecIncomplete, vsLineManual, sSemanticReview,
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
    + vsLineModule.length + vsLineCoverage.length + vsLineSpecIncomplete.length
    + vaManual.filter(( aEntry ) => aEntry.bRefuses ).length
    + vaStrict.filter(( aEntry ) => aEntry.bRefuses ).length;
  const vsModularizationNotice = bImplicitWholeProject
    ? [ "Modularization recommendation: this project is validated as one implicit whole-project module; run concord propose-modules --prompt to define semantic modules." ]
    : [];
  fWrite( vsLine.concat(
    vsModularizationNotice,
    vsLineChild,
    [ cRefusing === 0 ? fsGatePassFooter() : fsGateRefusalFooter( cRefusing ) ]
  ).join( "\n" ) + "\n" );
  return cRefusing === 0 ? 0 : 1;
};

const fzMain = ( ...vaArg ) => require( "./validate-command.js" ).fzMain(
  ...vaArg
);

module.exports = { fzMain, fzGate, fvsLineStrictGate, sUsage,
  fbAffectedValidationLine };
