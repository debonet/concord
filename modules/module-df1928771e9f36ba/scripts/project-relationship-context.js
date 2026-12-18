"use strict";

const path = require( "path" );
const { ConfigReader, sFileConfig } = require( "./concord-config.js" );
const { ParseCache, fsFingerprintParser } = require( "./parse-cache.js" );
const { faOverlay, fsDiffForOverlay } = require( "./concord-overlay.js" );
const { fsNormal } = require( "./artifact-text-identity.js" );
const { fsCodeNormal } = require( "./code-text-normalization.js" );
const { fsPathClean } = require( "./artifact-target-resolution.js" );
const { fvnLineStart, fnLineAt } = require( "./source-text-utilities.js" );
const { faCreateLanguageRegistry } = require( "../../module-4a54c738331d3656/scripts/language-registry.js" );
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
const { faModel } = require( "./relationship-index.js" );

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );
const reOwnerText = /^\s*@spec/;
const reOwnerLine = /^\s*\/\/ @spec +(\S+\.md)\s*$/;
const reLinkPart = /^(\s*\/\/ @(?:proves|guards) +)(\S+?)\s+part=(\S*)/;
const vtKindMisplacedInTest = [
  [ "tested-by", aFormTestedBy.reText, aFormTestedBy.reLoose ],
  [ "checks", aFormChecks.reText, aFormChecks.reLoose ]
];
const reRunLine = /^\s*\/\/\s*@(?:spec|proves|guards|implements)/;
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

const faModelForContext = ( reader, aParseCache ) => {
  const aModel = faModel( faInputForReader( reader, reader.fvaSpec()));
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
// @implements s-abvpic
// @implements s-jrmhcf
// @implements s-8d6t2c
// @implements s-vqw2ei
// @implements s-936y5v
// @implements s-6q1v8x
// @implements s-7m4q2p
// #im-9791ad50
// @tested-by #it-56co0i
// @tested-by #ut-3eb84t
// @tested-by #ut-zhg9i0
// @tested-by #ut-u4v1jm
// @tested-by #ut-j6q0a3
// @tested-by #ut-vxbq28
// @tested-by #ut-9cb4m0
// @tested-by #ut-m8a4pv
const faContextModel = ( sDirRoot, { bUseParseCache = true } = {}) => {
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){ return { sProblem: aRead.sProblem };}
  const aParseCache = bUseParseCache
    ? new ParseCache( sDirRoot, fsFingerprintParser( aRead.aConfig ))
    : undefined;
  const reader = new TreeReader( sDirRoot, aRead.aConfig, aParseCache );
  const aModel = faModelForContext( reader, aParseCache );
  return { sProblem: null, reader, aModel };
};

module.exports = { faContextModel };
