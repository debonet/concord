"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faModel, TreeReader } = require( "./spec-map-index.js" );
const { ConfigReader } = require( "./concord-config.js" );
const { fsPosix } = require( "./spec-coverage-collect.js" );
const {
  CoverageReader, LoadGraph, EvidenceReader, faExecution,
  faTestUnitExecution
} = require( "./link-propose-evidence.js" );
const { fbPathSpaced } = require( "./link-propose-ranking.js" );
const { LinkWriter } = require( "./link-propose-apply.js" );
const { faConfirmParsed } = require( "./link-propose-confirm.js" );
const { fzCompareMarker } = require( "./link-propose-report-shared.js" );
const { fsProposals } = require( "./link-propose-proposals.js" );
const { fsEvaluation } = require( "./link-propose-evaluation.js" );

const sName = "link-propose";
const cTopDefault = 5;
const reTop = /^[1-9][0-9]*$/;
const asFlagMode = new Set([
  "--file", "--apply", "--tested-by", "--evaluate"
]);
const asFlagPath = new Set([ "--file", "--apply" ]);
const asModeTop = new Set([ "propose", "--file" ]);
const sUsage = (
  "usage: concord link-propose [<spec path>] [--top <n>] | --file <path> [--top <n>] "
  + "| --apply <confirm file> | --tested-by [<spec path>] "
  + "| --evaluate [<spec path>]\n"
);

const fbFlagArgBad = ( s ) => s === undefined || s.startsWith( "--" );

const faArgsStep = ( aArgs, vsArg, n ) => {
  const s = vsArg[ n ];
  if( s === "--top" ){
    const bBad = aArgs.nTop !== null || !reTop.test( vsArg[ n + 1 ] || "" );
    return [{ ...aArgs, bBad, nTop: Number( vsArg[ n + 1 ]) }, n + 2 ];
  }
  if( asFlagMode.has( s )){
    const bPath = asFlagPath.has( s );
    const bBad = aArgs.sMode !== "propose"
      || ( bPath && fbFlagArgBad( vsArg[ n + 1 ]));
    return [{
      ...aArgs, bBad, sMode: s, sPath: bPath ? vsArg[ n + 1 ] : null
    }, n + ( bPath ? 2 : 1 )];
  }
  const bBad = s.startsWith( "--" ) || aArgs.sPathSpec !== null;
  return [{ ...aArgs, bBad, sPathSpec: s }, n + 1 ];
};

// @implements s-xtahx4
// #im-e9e7e9e0
// @tested-by #ut-9os4j7
const faArgs = ( vsArg ) => {
  let aArgs = { sMode: "propose", sPathSpec: null, sPath: null, nTop: null };
  let n = 0;
  while( n < vsArg.length ){
    const [ aNext, nNext ] = faArgsStep( aArgs, vsArg, n );
    if( aNext.bBad ){ return null;}
    aArgs = aNext;
    n = nNext;
  }
  if( asFlagPath.has( aArgs.sMode ) && aArgs.sPathSpec !== null ){
    return null;
  }
  return aArgs.nTop !== null && !asModeTop.has( aArgs.sMode ) ? null : aArgs;
};

class ProjectReading {
  constructor( sDirRoot, aConfig ){
    const reader = new TreeReader( sDirRoot, aConfig );
    const vaSpec = reader.fvaSpec();
    const vaTest = reader.fvaTest();
    const aFilesRead = reader.faFilesRead();
    this.sDirRoot = sDirRoot;
    this.aConfig = aConfig;
    this.aModel = faModel({
      vaSpec,
      vaTest,
      ...aFilesRead,
      vaRecord: reader.fvaRecord(),
      fbExists: ( sPath ) => reader.fbExists( sPath ),
      aFiles: reader
    });
    this.asTextForPath = new Map( vaTest.concat( aFilesRead.vaCiter ).map((
      aFile
    ) => [ fsPosix( aFile.sPath ), aFile.sText ]));
    this.vsPathImpl = aFilesRead.vaCiter
      .map(( aFile ) => fsPosix( aFile.sPath ))
      .sort();
    this.vsPathSpec = vaSpec.map(( aSpec ) => fsPosix( aSpec.sPath ));
    this.aMeasurement = undefined;
    this.evidence = null;
  }

  fsPathRel( sArg ){
    return fsPosix( path.relative(
      this.sDirRoot, path.resolve( this.sDirRoot, sArg )
    ));
  }

  faMeasurement(){
    if( this.aMeasurement === undefined ){
      this.aMeasurement = new CoverageReader( this.sDirRoot ).faMeasurement();
    }
    return this.aMeasurement;
  }

  fEvidence(){
    if( this.evidence !== null ){ return this.evidence;}
    const graph = new LoadGraph(
      this.sDirRoot, this.aConfig.vsDirIgnored, this.asTextForPath
    );
    this.evidence = new EvidenceReader({
      aModel: this.aModel,
      graph,
      aTestExecution: faTestUnitExecution(
        this.faMeasurement(), this.aModel,
        ( sPath ) => graph.fsText( sPath ), new Set( this.vsPathImpl )
      ),
      aExecution: faExecution(
        this.faMeasurement(),
        this.aModel,
        ( sPath ) => graph.fsText( sPath ),
        new Set( this.vsPathImpl )
      ),
      vsPathImpl: this.vsPathImpl
    });
    return this.evidence;
  }
}

const fvaMarkerUnlinked = ( aModel, sPathSpec ) => aModel.aLines
  .vaNoImplementation
  .filter(( aMarker ) => sPathSpec === null || aMarker.sPath === sPathSpec )
  .slice()
  .sort( fzCompareMarker );


// @implements s-1harch
// #im-c35509b6
// @tested-by #ut-2neylp
const fWarnSpaced = ( reading, fWriteErr ) => Array.from(
  new Set( reading.vsPathImpl )
)
  .filter( fbPathSpaced )
  .forEach(( sPath ) => fWriteErr(
    sName + ": " + sPath + " is never proposed: its path holds whitespace\n"
  ));

// @implements s-tlgm8e
// @implements s-39kb2j
// @implements s-fchiq4
// @implements s-gizegg
// @implements s-k5ttgk
// @implements s-ms5aa9
// @implements s-l8ny53
// @tested-by #it-cse67v
// @tested-by #it-6jars1
// @tested-by #ut-vocss7
// @tested-by #ut-zjwgdv
// @tested-by #it-w3roa5
// @tested-by #it-sn90ef
// @tested-by #it-kakong
// #im-95b7ad7b
const fzPropose = ( reading, aArgs, aOut ) => {
  const cTop = aArgs.nTop === null ? cTopDefault : aArgs.nTop;
  fWarnSpaced( reading, aOut.fWriteErr );
  if( aArgs.sMode === "--file" ){
    const sPath = reading.fsPathRel( aArgs.sPath );
    aOut.fWrite( fsProposals(
      reading,
      fvaMarkerUnlinked( reading.aModel, null ),
      ( vaCandidate ) => {
        const vaShown = vaCandidate.filter(( a ) => a.sPath === sPath );
        return vaShown.length === 0 ? null : vaShown;
      }
    ));
    return 0;
  }
  aOut.fWrite( fsProposals(
    reading,
    fvaMarkerUnlinked( reading.aModel, aArgs.sPathSpec ),
    ( vaCandidate ) => vaCandidate.slice( 0, cTop )
  ));
  return 0;
};

// @implements s-vmwsli
// @implements s-5eou7w
// @implements s-ysdk89
// #im-b8b91e15
// @tested-by #ut-ik48hd
// @tested-by #it-67yo0k
// @tested-by #it-porchg
const fzWrite = ( reading, aArgs, aOut, aConfirm ) => {
  const writer = new LinkWriter({
    sDirRoot: reading.sDirRoot,
    aModel: reading.aModel,
    asTextForPath: reading.asTextForPath,
    asPathImpl: new Set( reading.vsPathImpl ),
    evidence: reading.fEvidence()
  });
  if( aConfirm !== null ){ writer.fApply( aArgs.sPath, aConfirm.vaLine );}
  else{
    const aModel = reading.aModel;
    writer.fTestedBy( Array.from( new Set( aModel.aLines.vaImplements
      .filter(( aRef ) => (
        aArgs.sPathSpec === null
        || aModel.avaMarkerForId.get( aRef.sId )[ 0 ].sPath === aArgs.sPathSpec
      ))
      .map(( aRef ) => fsPosix( aRef.sPath )))).sort());
  }
  aOut.fWrite( writer.fsReport());
  return fzExitForRefused( writer.acCount.refused );
};

// @implements s-3smw7c
// #im-302f8581
// @tested-by #ut-rwrp3l
// @tested-by #it-ysshej
const fzExitForRefused = ( cRefused ) => cRefused === 0 ? 0 : 1;

// @implements s-ner018
// #im-ae2739cd
// @tested-by #it-h9ez22
// @tested-by #ut-gzhv64
const fsProblemForArgs = ( reading, aArgs ) => {
  if( aArgs.sPathSpec !== null
    && !reading.vsPathSpec.includes( reading.fsPathRel( aArgs.sPathSpec ))
  ){
    return "no spec at " + aArgs.sPathSpec;
  }
  if( aArgs.sMode === "--file"
    && !reading.vsPathImpl.includes( reading.fsPathRel( aArgs.sPath ))
  ){
    return "no implementation file at " + aArgs.sPath;
  }
  return null;
};

const fsTextConfirm = ( sDirRoot, sPath ) => {
  try{ return fs.readFileSync( path.resolve( sDirRoot, sPath ), "utf8" );}
  catch( xErr ){ return null;}
};

const fzConfirmBad = ( aArgs, aConfirm, fWriteErr ) => {
  aConfirm.vaBad.forEach(( aBad ) => fWriteErr(
    sName + ": " + aArgs.sPath + ":" + aBad.nLine + " is malformed: "
    + aBad.sLine + "\n"
  ));
  return 1;
};

// @implements s-5eou7w
// @implements s-ner018
// @implements s-kx8ajy
// @implements s-tq6by8
// #im-00a5e9b1
// @tested-by #it-67yo0k
// @tested-by #it-h9ez22
// @tested-by #ut-3g4d2l
// @tested-by #it-sgl0xj
// @tested-by #ut-iv8h2r
// @tested-by #it-1ra4rx
const fzRun = ( sDirRoot, aConfig, aArgs, aOut ) => {
  let aConfirm = null;
  if( aArgs.sMode === "--apply" ){
    const sText = fsTextConfirm( sDirRoot, aArgs.sPath );
    if( sText === null ){
      aOut.fWriteErr( sName + ": cannot read " + aArgs.sPath + "\n" );
      return 2;
    }
    aConfirm = faConfirmParsed( sText );
    if( aConfirm.vaBad.length > 0 ){
      return fzConfirmBad( aArgs, aConfirm, aOut.fWriteErr );
    }
  }
  const reading = new ProjectReading( sDirRoot, aConfig );
  const sProblem = fsProblemForArgs( reading, aArgs );
  if( sProblem !== null ){
    aOut.fWriteErr( sName + ": " + sProblem + "\n" );
    return 2;
  }
  const sPathSpec = aArgs.sPathSpec === null
    ? null
    : reading.fsPathRel( aArgs.sPathSpec );
  const aArgsRel = { ...aArgs, sPathSpec };
  if( aArgs.sMode === "--evaluate" ){
    aOut.fWrite( fsEvaluation( reading, sPathSpec ));
    return 0;
  }
  if( aArgs.sMode === "--apply" || aArgs.sMode === "--tested-by" ){
    return fzWrite( reading, aArgsRel, aOut, aConfirm );
  }
  return fzPropose( reading, aArgsRel, aOut );
};

// @implements s-u56cnv
// @implements s-x0jvzk
// @implements s-hydx73
// @implements s-58lkl7
// @implements s-xtahx4
// @implements s-8qvv6k
// #im-c8539db0
// @tested-by #ut-9xgb38
// @tested-by #it-kakong
// @tested-by #it-348jrm
// @tested-by #it-h9ez22
// @tested-by #ut-29e5up
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){
    fWriteErr( sName + ": " + aRead.sProblem + "\n" );
    return 2;
  }
  const aArgs = faArgs( vsArg );
  if( aArgs === null ){
    fWriteErr( sUsage );
    return 2;
  }
  return fzRun( sDirRoot, aRead.aConfig, aArgs, { fWrite, fWriteErr });
};

module.exports = {
  faArgs, fzMain, fzWrite, fsEvaluation, fWarnSpaced, fzExitForRefused,
  fsProblemForArgs, fsTextConfirm, fzConfirmBad, fzRun, fzPropose
};
