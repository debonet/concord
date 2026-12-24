"use strict";

const { faGuidanceOperations } = require( "../../query/scripts/query-report-guidance.js" );
const { fsViaShown } = require( "./query-report-guidance.js" );
const { fsHash } = require( "../../query/scripts/query-report-composition.js" );
const { faCheckOperations } = require( "./query-report-checks.js" );
const { faCrossSuiteOperations } = require(
  "./query-report-cross-suite.js"
);
const { faProbeOperations } = require( "../../query/scripts/query-report-probes.js" );
const { faRootOperations } = require( "./query-report-root.js" );
const { faSupersessionOperations } = require(
  "./query-report-supersession.js"
);
const { faCandidateOperations } = require( "./query-report-candidates.js" );
const { faSidOperations } = require( "../../query/scripts/query-report-sid-types.js" );
const { fsLineForCall } = require( "./query-report-test-calls.js" );

const faQueryReportOperations = ( a ) => {
  const aGuidance = faGuidanceOperations({ ...a, fsViaShown });
  const aCheck = faCheckOperations( a );
  const aCrossSuite = faCrossSuiteOperations( a );
  const aRoot = faRootOperations( a );
  const aSupersession = faSupersessionOperations( a );
  const aCandidate = faCandidateOperations({ ...a, fsLineForCall });
  const aSid = faSidOperations({
    ...a,
    fsRoot: aRoot.fsRoot,
    fsLineForRecord: aSupersession.fsLineForRecord
  });
  const aProbe = faProbeOperations({ ...a, fsLineForCall });

  const afsQueryForFlag = {
    "--hash": fsHash,

    // @implements s-f4i8dl
    // @tested-by #it-ullync
    // @tested-by #ut-4p6afe
    // #im-f5834136
    "--sid": aSid.fsSidAny,

    // @implements s-f4i8dl
    // @tested-by #ut-hfsmmx
    // #im-c77b02f1
    "--candidates": aCandidate.fsCandidates,
    "--root": aRoot.fsRoot,

    // @implements s-e7c28b
    // @tested-by #ut-8v90ai
    // #im-a9b5c71e
    "--supersession": aSupersession.fsSupersession
  };
  const afsListForFlag = {
    "--cross-suite": aCrossSuite.fsCrossSuite,
    "--probes": aProbe.fsProbes,
    "--interactive": aCheck.fsInteractive,
    "--guidance": aGuidance.fsGuidance
  };

  return {
    fsCrossSuite: aCrossSuite.fsCrossSuite,
    fsProbes: aProbe.fsProbes,
    fsInteractive: aCheck.fsInteractive,
    fvsLineForCheck: aCheck.fvsLineForCheck,
    fsGuidance: aGuidance.fsGuidance,
    fsSid: aSid.fsSid,
    fsSidAny: aSid.fsSidAny,
    fsLineForCall,
    fsLineSidImplements: aSid.fsLineSidImplements,
    fsViaShown: aGuidance.fsViaShown,
    fsSuiteForPath: aCrossSuite.fsSuiteForPath,
    fbLinkCoversTest: aCrossSuite.fbLinkCoversTest,
    fsCandidates: aCandidate.fsCandidates,
    fsRoot: aRoot.fsRoot,
    fsSupersession: aSupersession.fsSupersession,
    afvsSidForType: aSid.afvsSidForType,
    afsQueryForFlag,
    afsListForFlag
  };
};

module.exports = { faQueryReportOperations };
