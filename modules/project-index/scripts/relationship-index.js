"use strict";

let faParseSpec, faParseTest, faMarkerAt, fvaMarkerForBlock,
  fsLeadForBlock, fbShaped, fvaUnmarkedForBlocks,
  fvaCallForSource, fbLineInHeader, faSourceForText, fbLineRunWhole,
  faCallBelowRun, ftCommentAt, faOwnerForComment, fsPartForLine,
  faLinkForComment, fvaLinkForForm, fvaRefMisplacedForComment,
  fvaTestIdentityMarker, fvaCodeReferenceForFile;
let fCommentAtImpl;
let fvaFollowsForScriptImpl;
let fvaMisplacedForFileImpl;
const ftCommentAtDeferred = ( ...aArg ) => fCommentAtImpl( ...aArg );
const fvaFollowsForScriptDeferred = ( ...aArg ) => (
  fvaFollowsForScriptImpl( ...aArg )
);
// @implements s-68vt2k
// @tested-by #ut-v2m6za
// #im-b67128e4
const fvaMisplacedForFileDeferred = ( ...aArg ) => (
  fvaMisplacedForFileImpl( ...aArg )
);

const path = require( "path" );
const { fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { faParser } = require( "../../artifact-model/scripts/artifact-parser.js" );
const { faCreateLanguageRegistry } = require( "../../language-readers/scripts/language-registry.js" );
const { fsCodeNormal } = require( "./code-text-normalization.js" );
const {
  fvnLineStart, fnLineAt, fbCommentContainsOffset
} = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { faImplementationReferenceParsing } = require(
  "./implementation-reference-parsing.js"
);
const {
  aFormLink,
  aFormGuard
} = require( "./test-directive-syntax.js" );
const {
  aFormImplements: aFormCodeImplements,
  aFormTestedBy,
  aFormChecks
} = require( "./implementation-directive-syntax.js" );
const aFormImplements = aFormCodeImplements;
const { faTestSourceParser } = require( "./test-source-parser.js" );
const { fvaCallForRe } = require( "./test-call-parser.js" );
const { faCreateTestProofResolution } = require(
  "./test-proof-resolution.js"
);
const { faCreateMisplacedReferenceAnalysis } = require(
  "./misplaced-reference-analysis.js"
);
const { fvaSpecIncluded } = require(
  "./specification-inclusion-expansion.js"
);
const {
  faTestSourceRelations: faTestSourceRelationsDefault
} = require( "./test-source-relations.js" );
const { faLines: faLinesForAnalysis } = require(
  "./code-line-relationship-analysis.js"
);
const { faGuidanceReferenceAnalysis } = require(
  "./guidance-reference-analysis.js"
);
const { fsPathClean } = require( "./artifact-target-resolution.js" );
const {
  fvaRegionScope
} = require( "./implementation-region-index.js" );
const { faImplementationIdentityState } = require(
  "./implementation-identity-index.js"
);
const {
  faRootRefs
} = require( "./specification-roots.js" );
const { faMotiveSupersession } = require(
  "./motive-supersession-analysis.js"
);
const { fvaObsoleteSpecForModel } = require(
  "./obsolete-spec-analysis.js"
);
const {
  faResolvedForCodeRef,
  faResolvedForTestedByRef,
  fvaCodeReferenceResolved
} = require( "./implementation-reference-resolution.js" );
const aMarkdownStructure = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const aReferenceSyntax = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { faIndexForMarkers } = require( "./specification-statements.js" );
const { fvaLinkAny } = require( "./test-reference-aggregation.js" );
const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );
const {
  asLanguageName, faProgramForPath, ftMaskRust, fnRustBlockEnd
} = require( "../../language-readers/scripts/languages/index" );


const reOwnerText = /^\s*@spec/;
const reOwnerLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @spec +(\\S+\\.md)\\s*$`
);
const reLinkText = aFormLink.reText;
const reLinkLine = aFormLink.reLine;
const reLinkLoose = aFormLink.reLoose;
const reLinkPart = new RegExp(
  `^(\\s*${sDirectiveSentinelPattern} @(?:proves|guards) +)(\\S+?)\\s+part=(\\S*)`
);
const reImplementsText = aFormCodeImplements.reText;
const reImplementsLine = aFormCodeImplements.reLine;
const reImplementsLoose = aFormCodeImplements.reLoose;
const reTestedByText = aFormTestedBy.reText;
const reTestedByLine = aFormTestedBy.reLine;
const reTestedByLoose = aFormTestedBy.reLoose;
const reChecksText = aFormChecks.reText;
const reChecksLine = aFormChecks.reLine;
const reChecksLoose = aFormChecks.reLoose;
const vtKindMisplacedInTest = [
  [ "tested-by", reTestedByText, reTestedByLoose ],
  [ "checks", reChecksText, reChecksLoose ]
];
const reNever = /(?!)/;
const reFileJsx = /\.(?:jsx|tsx)$/;
const reRunLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern}\\s*@(?:spec|proves|guards|implements)`
);
const asKeyAnswer = new Set([ "pass", "fail", "unable" ]);
const sLineComplete = "Statement ids: complete";

const fsFenceAfter = aMarkdownStructure.fsFenceAfter;

const fsKindForLine = aMarkdownStructure.fsKindForLine;

const fbBlockEnds = aMarkdownStructure.fbBlockEnds;

const fbLineInSpan = aMarkdownStructure.fbLineInSpan;

const fvsOpenAfter = aMarkdownStructure.fvsOpenAfter;

const fvsKindForLines = aMarkdownStructure.fvsKindForLines;

const fvaBlockForKind = aMarkdownStructure.fvaBlockForKind;

const fnColForLine = aMarkdownStructure.fnColForLine;

const faTextForBlock = aMarkdownStructure.faTextForBlock;

const fvtSpanForText = aMarkdownStructure.fvtSpanForText;
const fbInSpan = aMarkdownStructure.fbInSpan;

const fbCompleteForLines = aMarkdownStructure.fbCompleteForLines;

const fvaFenceUnclosed = aMarkdownStructure.fvaFenceUnclosed;

const fsSlugForHeading = aMarkdownStructure.fsSlugForHeading;

// Source parsing and ownership helpers are supplied by test-source-parser.

// Test source-region relation helpers are provided by test-source-relations.

// Owner and link directives are parsed by test-source-parser.

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

const aFilesNone = {
  fsKind: () => null,
  fsTextAt: () => null,
  fvsPathFile: () => [],
  fbPathInSpec: ( sPath ) => sPath === "specs"
    || sPath.startsWith( "specs/" )
    || sPath === "intent" || sPath.startsWith( "intent/" ),
  fvaSpecCollection: () => ({ vsPath: [], sReason: "no collection reader" })
};

const aObsInputNone = {
  sPathObs: null, sTextObs: null, vaRules: [], vaCode: []
};

// @implements s-zbqk19
// @implements s-gpjrnd
// @implements s-68vt2k
// @implements s-v7n4cz
// @implements s-yq6p2f
// @implements s-7dp3ka
// @implements s-5m8c2v
// @implements s-2d061f
// @implements s-n67sod
// @implements s-v7vm5p
// @tested-by #ut-loph47
// @tested-by #ut-k8w5hd
// @tested-by #ut-70sly7
// @tested-by #ut-6zb1ko
// @tested-by #ut-m6r2qv
// #im-c0080467
const faModel = ({
  vaSpec, vaTest, vaCiter, vaGuided, vaSideBad, vaRecord, fbExists, aFiles, aObsInput,
  aParseCache, sDirRoot, aProviders = {}
}) => {
  const faProvider = ( sName, sKey, fDefault ) => (
    aProviders[ sName ]?.[ sKey ] || fDefault
  );
  const fSpecIncluded = faProvider(
    "specification-inclusion-expansion", "fvaSpecIncluded", fvaSpecIncluded
  );
  const fIndexForMarkers = faProvider(
    "specification-statements", "faIndexForMarkers", faIndexForMarkers
  );
  const fMotiveSupersession = faProvider(
    "motive-supersession-analysis", "faMotiveSupersession",
    faMotiveSupersession
  );
  const fRootRefs = faProvider(
    "specification-roots", "faRootRefs", faRootRefs
  );
  const fObsoleteSpecForModel = faProvider(
    "obsolete-spec-analysis", "fvaObsoleteSpecForModel",
    fvaObsoleteSpecForModel
  );
  const fTestSourceRelations = faProvider(
    "test-source-relations", "faTestSourceRelations",
    faTestSourceRelationsDefault
  );
  const fCreateTestProofResolution = faProvider(
    "test-proof-resolution", "faCreateTestProofResolution",
    faCreateTestProofResolution
  );
  const { fvaTestResolved: fTestResolved } = fCreateTestProofResolution({
    faParseTest, fTestSourceRelations
  });
  const fImplementationIdentityState = faProvider(
    "implementation-identity-index", "faImplementationIdentityState",
    faImplementationIdentityState
  );
  // @implements s-etnggy
  // #im-964ae814
  // @tested-by #ut-6zb1ko
  const faParseSpecCached = ( aSpec ) => {
    const aInput = {
      sPath: fsPosix( aSpec.sPath ),
      sText: aSpec.sText,
      nSize: aSpec.nSize,
      sMtimeNs: aSpec.sMtimeNs
    };
    return aParseCache === undefined
      ? faParseSpec( aInput )
      : aParseCache.fxParse( "spec", aInput, faParseSpec );
  };
  const vaSpecParsed = fSpecIncluded(
    vaSpec.map( faParseSpecCached ), aParseCache
  );
  const vaMarker = vaSpecParsed.flatMap(( aSpec ) => aSpec.vaMarker );
  const aIndex = fIndexForMarkers( vaMarker );
  const aMotiveSupersession = fMotiveSupersession(
    vaMarker, aIndex.avaMarkerForId
  );
  const aRootRefs = fRootRefs({ vaMarker, ...aIndex });
  const vaTestParsed = fTestResolved( vaTest, aIndex, aParseCache );
  const vaCode = vaCiter || [];
  const aModel = {
    vaSpecParsed,
    vaMarker,
    ...aIndex,
    vaSupersession: aMotiveSupersession.vaSupersession,
    vaSupersessionBad: aMotiveSupersession.vaBad,
    aRootRefs,
    vaObsoleteSpec: fObsoleteSpecForModel({
      vaMarker, vaSupersession: aMotiveSupersession.vaSupersession, aRootRefs
    }),
    vaTestParsed,
    vaCallTest: vaTestParsed.flatMap(( aTest ) => (
      aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" )
    )),
    vaGeneratedOutput: aFiles?.vaGeneratedOutput || [],
    vaLink: vaTestParsed.flatMap(( aTest ) => aTest.vaLink ),
    vaGuard: vaTestParsed.flatMap(( aTest ) => aTest.vaGuard ),
    vaLinkAny: vaTestParsed.flatMap( fvaLinkAny ),
    vaCode,
    aFiles,
    vaSideBad: vaSideBad || [],
    aParseCache,
    aUseTextForBlock: new WeakMap(),
    vaCodeRef: [],
    vaTestParsed,
    aObsInput: aObsInput || aObsInputNone
  };
  const aLineProviders = {
    ...aProviders,
    "implementation-reference-resolution": {
      ...aProviders[ "implementation-reference-resolution" ],
      fvaCodeReferenceResolved:
        aProviders[ "implementation-reference-resolution" ]
          ?.fvaCodeReferenceResolved
          || (( aSource ) => fvaCodeReferenceResolved(
            aSource,
            {
              fvaCodeReferenceForFile,
              faResolvedForCodeRef,
              faResolvedForTestedByRef
            }
          ))
    },
    "guidance-reference-analysis": {
      ...aGuidanceProviders,
      ...aProviders[ "guidance-reference-analysis" ]
    }
  };
  const aLines = faLinesForAnalysis( aModel, {
      vaGuided: vaGuided || vaCiter || [],
      vaRecord: vaRecord || [],
      fbExists: fbExists || (() => false ),
      aFiles: aFiles || aFilesNone
    }, aLineProviders );
  const aIdentity = fImplementationIdentityState(
    vaCode, aLines.vaCodeRef, {
      ...aFiles?.aConfig,
      faLanguageForPath
    }
  );
  aLines.vaCodeRef = aIdentity.vaCodeRef;
  aLines.vaImplements = aIdentity.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  aLines.vaImplementationGroup = aIdentity.vaImplementationGroup;
  aLines.vaImplementationIdentityBad = aIdentity.vaImplementationIdentityBad;
  aModel.vaCodeRef = aIdentity.vaCodeRef;
  return { ...aModel, aLines };
};

const {
  maLanguage,
  faLanguageForPath,
  ftMaskForPath,
  fbTestPathForLanguage,
  fvsClassForFile,
  fsNormalForFile,
  fbFileForLanguages
} = faCreateLanguageRegistry({
  fsNormal,
  fsCodeNormal,
  fvnLineStart,
  fnLineAt,
  fsPosix,
  fvaMisplacedForFile: fvaMisplacedForFileDeferred,
  ftCommentAt: ftCommentAtDeferred,
  reImplementsText, reImplementsLine, reImplementsLoose,
  reTestedByText, reTestedByLine, reTestedByLoose,
  reChecksText, reChecksLine, reChecksLoose,
  fvaCallForRe,
  fvaFollowsForCommentReader: ( aFile ) => fvaFollowsForScriptDeferred( aFile )
});
const aMisplacedReferenceAnalysis = faCreateMisplacedReferenceAnalysis({
  faLanguageForPath,
  aFormLink,
  aFormGuard,
  aFormImplements: aFormCodeImplements,
  aFormTestedBy,
  aFormChecks
});
fvaMisplacedForFileImpl = aMisplacedReferenceAnalysis.fvaMisplacedForFile;
const aGuidanceProviders = faGuidanceReferenceAnalysis({
  faLanguageForPath
});
fvaFollowsForScriptImpl = aGuidanceProviders.fvaFollowsForScript;
({ fvaCodeReferenceForFile } = faImplementationReferenceParsing({
  faLanguageForPath,
  fvaRegionScope,
  fsPosix
}));

({
  faParseTest, fvaCallForSource, fbLineInHeader, faSourceForText, fbLineRunWhole,
  faCallBelowRun, ftCommentAt, faOwnerForComment, fsPartForLine,
  faLinkForComment, fvaLinkForForm, fvaRefMisplacedForComment,
  fvaTestIdentityMarker
} = faTestSourceParser({
  ftMaskForPath, fvnLineStart, faLanguageForPath, fnLineAt, reRunLine,
  aFormLink, aFormGuard, aFormImplements, fvaRegionScope,
  reOwnerText, reOwnerLine, reLinkPart, vtKindMisplacedInTest, fsPosix
}));
fCommentAtImpl = ftCommentAt;

({
  faParseSpec, faMarkerAt, fvaMarkerForBlock,
  fsLeadForBlock, fbShaped, fvaUnmarkedForBlocks
} = faParser({
  aMarkdownStructure: {
    ...aMarkdownStructure, fvnLineStart
  },
  aReferenceSyntax
}));
// @implements s-k4md8p
// @implements s-bnd064
// @tested-by #ut-n8yvnp
// #im-79bd0230
module.exports = { faModel };
