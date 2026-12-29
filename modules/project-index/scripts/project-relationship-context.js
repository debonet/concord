"use strict";

const path = require( "path" );
const { ConfigReader, sFileConfig } = require( "./concord-config.js" );
const { ParseCache, fsFingerprintParser } = require( "./parse-cache.js" );
const { faOverlay, fsDiffForOverlay } = require( "./concord-overlay.js" );
const { fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fsCodeNormal } = require( "./code-text-normalization.js" );
const { fsPathClean } = require( "./artifact-target-resolution.js" );
const { fvnLineStart, fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { faCreateLanguageRegistry } = require( "../../language-readers/scripts/language-registry.js" );
const { faCreateMisplacedReferenceAnalysis } = require(
  "./misplaced-reference-analysis.js"
);
const { faGuidanceReferenceAnalysis } = require(
  "./guidance-reference-analysis.js"
);
const { faTestSourceParser } = require( "./test-source-parser.js" );
const { fvaCallForRe } = require( "./test-call-parser.js" );
const { aFormLink, aFormGuard } = require( "./test-directive-syntax.js" );
const {
  aFormImplements, aFormTestedBy, aFormChecks
} = require( "./implementation-directive-syntax.js" );
const { fvaRegionScope } = require( "./implementation-region-index.js" );
const { faInputForReader } = require( "./project-source-assembly.js" );
const { faSourceReader } = require( "./project-source-reader.js" );
const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );
const { faModel } = require( "./relationship-index.js" );
const fRunPhaseNoop = ( sPhase, fRun ) => fRun();

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );
const reOwnerText = /^\s*@spec/;
const reOwnerLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @spec +(\\S+\\.md)\\s*$`
);
const reLinkPart = new RegExp(
  `^(\\s*${sDirectiveSentinelPattern} @(?:proves|guards) +)(\\S+?)\\s+part=(\\S*)`
);
const vtKindMisplacedInTest = [
  [ "tested-by", aFormTestedBy.reText, aFormTestedBy.reLoose ],
  [ "checks", aFormChecks.reText, aFormChecks.reLoose ]
];
const reRunLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern}\\s*@(?:spec|proves|guards|implements)`
);
let ftCommentAtImpl;
let fvaFollowsForScriptImpl;
let fvaMisplacedForFileImpl;
const ftCommentAtDeferred = ( ...aArg ) => ftCommentAtImpl( ...aArg );
const fvaFollowsForScriptDeferred = ( ...aArg ) => (
  fvaFollowsForScriptImpl( ...aArg )
);
const fvaMisplacedForFileDeferred = ( ...aArg ) => (
  fvaMisplacedForFileImpl( ...aArg )
);

const aLanguageRegistry = faCreateLanguageRegistry({
  fsNormal,
  fsCodeNormal,
  fvnLineStart,
  fnLineAt,
  fsPosix,
  fvaMisplacedForFile: fvaMisplacedForFileDeferred,
  ftCommentAt: ftCommentAtDeferred,
  reImplementsText: aFormImplements.reText,
  reImplementsLine: aFormImplements.reLine,
  reImplementsLoose: aFormImplements.reLoose,
  reTestedByText: aFormTestedBy.reText,
  reTestedByLine: aFormTestedBy.reLine,
  reTestedByLoose: aFormTestedBy.reLoose,
  reChecksText: aFormChecks.reText,
  reChecksLine: aFormChecks.reLine,
  reChecksLoose: aFormChecks.reLoose,
  fvaCallForRe,
  fvaFollowsForCommentReader: ( aFile ) => (
    fvaFollowsForScriptDeferred( aFile )
  )
});
const {
  maLanguage, faLanguageForPath, fsNormalForFile, ftMaskForPath,
  fbTestPathForLanguage, fbFileForLanguages
} = aLanguageRegistry;
const aMisplacedReferenceAnalysis = faCreateMisplacedReferenceAnalysis({
  faLanguageForPath,
  aFormLink,
  aFormGuard,
  aFormImplements,
  aFormTestedBy,
  aFormChecks
});
fvaMisplacedForFileImpl = aMisplacedReferenceAnalysis.fvaMisplacedForFile;
const aGuidanceProviders = faGuidanceReferenceAnalysis({ faLanguageForPath });
fvaFollowsForScriptImpl = aGuidanceProviders.fvaFollowsForScript;
const aTestSourceParser = faTestSourceParser({
  ftMaskForPath,
  fvnLineStart,
  faLanguageForPath,
  fnLineAt,
  reRunLine,
  aFormLink,
  aFormGuard,
  aFormImplements,
  fvaRegionScope,
  reOwnerText,
  reOwnerLine,
  reLinkPart,
  vtKindMisplacedInTest,
  fsPosix
});
ftCommentAtImpl = aTestSourceParser.ftCommentAt;

const { TreeReader } = faSourceReader({
  ConfigReader,
  sFileConfig,
  fsPosix,
  fsPathClean,
  fbTestPathForLanguage,
  faLanguageForPath,
  ftMaskForPath,
  fsNormalForFile,
  faOverlay,
  fsDiffForOverlay,
  fbFileForLanguages,
  maLanguage
});

// @implements s-057fc5
// @implements s-6cb339
// @implements s-936y5v
// @implements s-6q1v8x
// @implements s-7m4q2p
// @tested-by #ut-m8a4pv
// #im-40ac0b27
const faModelForContext = (
  reader, aParseCache, fPhase = fRunPhaseNoop
) => {
  const aInput = fPhase( "source discovery and parsing", () =>
    faInputForReader( reader, reader.fvaSpec())
  );
  const aModel = fPhase( "relationship indexing", () => faModel( aInput ));
  aModel.vaSourceFastCheck = [
    ...( aInput.vaSpec || []), ...( aInput.vaTest || []),
    ...( aInput.vaGuided || [])
  ];
  const maTestText = new Map(
    reader.fvaTest().map(( aFile ) => [ fsPosix( aFile.sPath ), aFile.sText ])
  );
  aModel.vaTestParsed.forEach(( aTest ) => {
    aTest.sText = maTestText.get( fsPosix( aTest.sPath ));
  });
  aParseCache?.fSave();
  return aModel;
};

// @implements s-n9ifqc
// @implements s-bnd001
// @implements s-jrmhcf
// @implements s-8d6t2c
// @implements s-vqw2ei
// @implements s-4be2d1
// @implements s-b80636
// #im-9791ad50
// @tested-by #it-56co0i
// @tested-by #ut-3eb84t
// @tested-by #ut-zhg9i0
// @tested-by #ut-u4v1jm
// @tested-by #ut-j6q0a3
// @tested-by #ut-vxbq28
// @tested-by #ut-9cb4m0
// @tested-by #ut-f8nepu
// @tested-by #it-21yfl8
const faContextModel = (
  sDirRoot,
  {
    bUseParseCache = true,
    faModelForContext: fBuildModel = faModelForContext,
    fRunPhase: fPhase = fRunPhaseNoop
  } = {}
) => {
  const { aRead, aParseCache, reader } = fPhase(
    "configuration and cache setup", () => {
      const aConfigRead = new ConfigReader( sDirRoot ).faConfig();
      if( aConfigRead.sProblem !== null ){
        return { aRead: aConfigRead, aParseCache: undefined, reader: undefined };
      }
      const aParse = bUseParseCache
        ? new ParseCache( sDirRoot, fsFingerprintParser( aConfigRead.aConfig ))
        : undefined;
      return {
        aRead: aConfigRead,
        aParseCache: aParse,
        reader: new TreeReader( sDirRoot, aConfigRead.aConfig, aParse )
      };
    }
  );
  if( aRead.sProblem !== null ){ return { sProblem: aRead.sProblem };}
  const aModel = fBuildModel( reader, aParseCache, fPhase );
  return { sProblem: null, reader, aModel };
};

module.exports = { faContextModel };
