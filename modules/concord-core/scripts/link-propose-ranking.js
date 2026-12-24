"use strict";

const { fvsTermForText } = require( "../../query/scripts/query-term-analysis.js" );
const { faRoots, fasIdProved } = require( "../../project-index/scripts/specification-roots.js" );
const { TermIndex } = require( "./link-propose-source.js" );
const { fAddTo } = require( "./link-propose-evidence.js" );

const reSpace = /\s/;
const reEncoded = /[\s,%]/g;
const aWeight = {
  executes: 1.2,
  loads: 1.0,
  reaches: 0.45,
  mentions: 0.8,
  defines: 0.9,
  names: 0.3,
  sibling: 0.6
};
const vsKindTest = [ "loads", "reaches", "mentions" ];

const frLog = ( c ) => Math.log( 1 + c );
const frShared = ( c ) => 1 / ( 1 + Math.log( Math.max( 1, c )));
const fbPathSpaced = ( sPath ) => reSpace.test( sPath );

const fsTermEncoded = ( sTerm ) => sTerm.replace( reEncoded, ( ch ) => (
  "%" + ch.charCodeAt( 0 ).toString( 16 ).toUpperCase().padStart( 2, "0" )
));

const favaCallForId = ( aModel ) => {
  const avaCall = new Map();
  aModel.vaCallTest.forEach(( aCall ) => {
    new Set( aCall.vaStmt.map(( aStmt ) => aStmt.sId )).forEach(( sId ) => {
      if( !avaCall.has( sId )){ avaCall.set( sId, []);}
      avaCall.get( sId ).push( aCall );
    });
  });
  return avaCall;
};

const favaConclusionForRoot = ( aModel ) => new Map(
  faRoots( aModel, fasIdProved( aModel )).vaRoot.map(( aRoot ) => [
    aRoot.aMarker,
    aRoot.vaConclusion.map(( aConclusion ) => aConclusion.aMarker )
  ])
);

const fsKeyHeading = ( aSpec, nLine ) => {
  for( let n = nLine - 1; n >= 0; n-- ){
    if( aSpec.vsKind[ n ] === "heading" ){ return aSpec.sPath + ":" + n;}
  }
  return aSpec.sPath + ":-";
};

const fbStmtUnique = ( aModel, aMarker ) => (
  aMarker.sType === "s" && !aMarker.bMalformed && aMarker.sId !== null
  && aModel.avaMarkerForId.get( aMarker.sId ).length === 1
);

const favaSiblingForKey = ( aModel ) => {
  const avaMarker = new Map();
  aModel.vaSpecParsed.forEach(( aSpec ) => aSpec.vaMarker
    .filter(( aMarker ) => fbStmtUnique( aModel, aMarker ))
    .forEach(( aMarker ) => {
      const sKey = fsKeyHeading( aSpec, aMarker.nLine );
      if( !avaMarker.has( sKey )){ avaMarker.set( sKey, []);}
      avaMarker.get( sKey ).push( aMarker );
    }));
  return avaMarker;
};

const fvsEvidenceForCandidate = ( aCandidate ) => [].concat(
  aCandidate.sStale === null ? [] : [ "stale=" + aCandidate.sStale ],
  [ "executes", "loads", "reaches", "mentions" ]
    .filter(( sKind ) => aCandidate.acKind[ sKind ] > 0 )
    .map(( sKind ) => sKind + "=" + aCandidate.acKind[ sKind ]),
  [ "defines", "names" ]
    .filter(( sKind ) => aCandidate.avsTerm[ sKind ].length > 0 )
    .map(( sKind ) => sKind + "=" + aCandidate.avsTerm[ sKind ]
      .map( fsTermEncoded ).join( "," )),
  aCandidate.cSibling > 0 ? [ "sibling=" + aCandidate.cSibling ] : []
);

const faCandidateEmpty = ( sPath ) => ({
  sPath,
  sStale: null,
  acKind: { executes: 0, loads: 0, reaches: 0, mentions: 0 },
  acSpread: { executes: 0, loads: 0, reaches: 0, mentions: 0 },
  avsTerm: { defines: [], names: []},
  cSibling: 0
});

class Proposer {
  constructor( aModel, evidence ){
    this.aModel = aModel;
    this.evidence = evidence;
    this.avaCallForId = favaCallForId( aModel );
    this.avaConclusion = favaConclusionForRoot( aModel );
    this.avaSibling = favaSiblingForKey( aModel );
    this.aSpecForPath = new Map( aModel.vaSpecParsed.map(( aSpec ) => [
      aSpec.sPath, aSpec
    ]));
    this.avsPathForId = new Map();
    aModel.aLines.vaImplements.forEach(( aRef ) => fAddTo(
      this.avsPathForId, aRef.sId, aRef.sPath
    ));
    this.avaStaleForId = new Map();
    aModel.aLines.vaCodeRef
      .filter(( aRef ) => (
        aRef.sKind === "implements" && aRef.sReason === "stale hash"
      ))
      .forEach(( aRef ) => {
        const vaStale = this.avaStaleForId.get( aRef.sTarget ) || [];
        vaStale.push( aRef );
        this.avaStaleForId.set( aRef.sTarget, vaStale );
      });
    this.acStmtForPath = null;
    this.aasPathForTerm = null;
    this.aasDefineForPath = new Map();
  }

  fvaCallProving( aMarker ){
    const asCall = new Set();
    const asMarkerSeen = new Set();
    const vaMarker = [ aMarker ];
    while( vaMarker.length > 0 ){
      const aNext = vaMarker.pop();
      if( asMarkerSeen.has( aNext )){ continue;}
      asMarkerSeen.add( aNext );
      ( this.avaCallForId.get( aNext.sId ) || []).forEach(( aCall ) => (
        asCall.add( aCall )
      ));
      ( this.avaConclusion.get( aNext ) || []).forEach(( aConclusion ) => (
        vaMarker.push( aConclusion )
      ));
    }
    return Array.from( asCall );
  }

  fvsPathTest( vaCall ){
    return Array.from( new Set( vaCall.map(( aCall ) => aCall.sPath ))).sort();
  }

  fasTouched( aMarker ){
    const vaCall = this.avaCallForId.get( aMarker.sId ) || [];
    const asPath = new Set();
    this.fvsPathTest( vaCall ).forEach(( sPathTest ) => [ "loads", "reaches" ]
      .forEach(( sKind ) => this.evidence.fasForTest( sKind, sPathTest )
        .forEach(( sPath ) => asPath.add( sPath ))));
    vaCall.forEach(( aCall ) => this.evidence.fasExecCall( aCall )
      .forEach(( sPath ) => asPath.add( sPath )));
    return asPath;
  }

  fcStmtForPath( sPath ){
    if( this.acStmtForPath === null ){
      this.acStmtForPath = new Map();
      this.aModel.vaMarker
        .filter(( aMarker ) => fbStmtUnique( this.aModel, aMarker ))
        .forEach(( aMarker ) => this.fasTouched( aMarker ).forEach((
          sPathTouched
        ) => this.acStmtForPath.set(
          sPathTouched, ( this.acStmtForPath.get( sPathTouched ) || 0 ) + 1
        )));
    }
    return this.acStmtForPath.get( sPath ) || 0;
  }

  // @implements s-055024
  // #im-6a966ba0
  // @tested-by #it-31ege5
  // @tested-by #it-4da09a
  // @tested-by #ut-byuy8l
  // @tested-by #ut-t1tnqt
  fIndexTerms( vaMarker ){
    const vsTerm = vaMarker.flatMap(( aMarker ) => (
      fvsTermForText( aMarker.sText )
    ));
    const index = new TermIndex( vsTerm );
    this.aasPathForTerm = new Map();
    this.evidence.vsPathImpl.forEach(( sPath ) => {
      const aFacts = this.evidence.graph.faFacts( sPath );
      this.aasDefineForPath.set( sPath, aFacts.asDefine );
      index.fasTermIn( aFacts.sCode ).forEach(( sTerm ) => (
        fAddTo( this.aasPathForTerm, sTerm, sPath )
      ));
    });
  }

  fasPathForTerm( sTerm ){
    return this.aasPathForTerm.get( sTerm ) || new Set();
  }

  fAddTerms( faCandidate, aMarker ){
    fvsTermForText( aMarker.sText ).forEach(( sTerm ) => (
      this.fasPathForTerm( sTerm ).forEach(( sPath ) => {
        const sKind = this.aasDefineForPath.get( sPath ).has( sTerm )
          ? "defines"
          : "names";
        faCandidate( sPath ).avsTerm[ sKind ].push( sTerm );
      })
    ));
  }

  // @implements s-nx74d5
  // #im-90fd5cae
  // @tested-by #it-zmesxo
  // @tested-by #it-cznk7i
  // @tested-by #ut-bynjz7
  fvaSibling( aMarker ){
    const aSpec = this.aSpecForPath.get( aMarker.sPath );
    return ( this.avaSibling.get( fsKeyHeading( aSpec, aMarker.nLine )) || [])
      .filter(( aOther ) => aOther.sId !== aMarker.sId );
  }

  // @implements s-qy3hrx
  // @tested-by #it-30f81o
  // @tested-by #it-78vx0o
  // @tested-by #it-lxe678
  // @tested-by #ut-maqz2j
  // #im-df0f36fb
  fAddCalls( faCandidate, vaCall ){
    const aasPathForTest = new Map();
    vaCall.forEach(( aCall ) => {
      if( !aasPathForTest.has( aCall.sPath )){
        aasPathForTest.set( aCall.sPath, new Set());
      }
      this.evidence.fasExecCall( aCall ).forEach(( sPath ) => (
        aasPathForTest.get( aCall.sPath ).add( sPath )
      ));
    });
    aasPathForTest.forEach(( asPath ) => {
      asPath.forEach(( sPath ) => {
        const aCandidate = faCandidate( sPath );
        aCandidate.acKind.executes++;
        aCandidate.acSpread.executes += asPath.size;
      });
    });
  }

  // @implements s-ozip2w
  // @implements s-2e76bt
  // @implements s-4j3efn
  // @tested-by #it-221ow7
  // @tested-by #it-snp54d
  // @tested-by #ut-7c4jkh
  // #im-7bcfec95
  fAddTests( faCandidate, vsPathTest ){
    vsPathTest.forEach(( sPathTest ) => {
      const cSpread = this.evidence.fcSpreadTest( sPathTest );
      vsKindTest.forEach(( sKind ) => this.evidence
        .fasForTest( sKind, sPathTest )
        .forEach(( sPath ) => {
          const aCandidate = faCandidate( sPath );
          aCandidate.acKind[ sKind ]++;
          aCandidate.acSpread[ sKind ] += cSpread;
        }));
    });
  }

  // @implements s-a92xug
  // #im-0006a641
  // @tested-by #it-zmesxo
  // @tested-by #ut-f31hsp
  fAddSiblings( faCandidate, aMarker ){
    this.fvaSibling( aMarker ).forEach(( aOther ) => (
      this.avsPathForId.get( aOther.sId ) || new Set()
    ).forEach(( sPath ) => { faCandidate( sPath ).cSibling++; }));
  }

  // @implements s-kbxici
  // #im-2f8ca5d8
  // @tested-by #ut-hg8x2v
  fAddStale( faCandidate, aMarker ){
    ( this.avaStaleForId.get( aMarker.sId ) || []).forEach(( aRef ) => {
      const aCandidate = faCandidate( aRef.sPath );
      if( aCandidate.sStale === null ){ aCandidate.sStale = aRef.sStamp;}
    });
  }

  frTermWeight( sTerm ){
    return frShared( this.fasPathForTerm( sTerm ).size );
  }

  // @implements s-2f5c83
  // @implements s-9ttbgh
  // @implements s-kuxzw7
  // @implements s-wn8kvy
  // @implements s-3iaiek
  // #im-13abfc98
  // @tested-by #it-ssni3n
  // @tested-by #it-bdi3ow
  // @tested-by #it-bhp207
  // @tested-by #it-vbjepo
  // @tested-by #ut-c7b6bj
  frRaw( aCandidate ){
    const rShared = frShared( this.fcStmtForPath( aCandidate.sPath ));
    const rKind = Object.keys( aCandidate.acKind ).reduce(( r, sKind ) => {
      const c = aCandidate.acKind[ sKind ];
      if( c === 0 ){ return r;}
      return r + aWeight[ sKind ] * frLog( c )
        * frShared( aCandidate.acSpread[ sKind ] / c )
        * ( sKind === "mentions" ? 1 : rShared );
    }, 0 );
    const rTerm = [ "defines", "names" ].reduce(( r, sKind ) => (
      r + aCandidate.avsTerm[ sKind ].reduce(( rT, sTerm ) => (
        rT + aWeight[ sKind ] * this.frTermWeight( sTerm )
      ), 0 )
    ), 0 );
    return rKind + rTerm + aWeight.sibling * frLog( aCandidate.cSibling );
  }

  // @implements s-qhnsu3
  // @tested-by #ut-zs4b2t
  // #im-94004e01
  frScore( aCandidate ){
    return aCandidate.sStale === null
      ? 1 - Math.exp( -this.frRaw( aCandidate ))
      : 1;
  }

// @implements s-8f0ac6
// #im-f80267a9
// @tested-by #ut-k9jx3s
  // @implements s-g1tzs3
  // @implements s-fbr7pr
  // #im-4ab741a1
  // @tested-by #ut-1gi0uj
  // @tested-by #it-mbi45k
  // @tested-by #it-6jlvg7
  fvaCandidate( aMarker, bOwnAbsent ){
    const aaCandidate = new Map();
    const faCandidate = ( sPath ) => {
      if( !aaCandidate.has( sPath )){
        aaCandidate.set( sPath, faCandidateEmpty( sPath ));
      }
      return aaCandidate.get( sPath );
    };
    const vaCall = this.fvaCallProving( aMarker );
    this.fAddCalls( faCandidate, vaCall );
    this.fAddTests( faCandidate, this.fvsPathTest( vaCall ));
    this.fAddTerms( faCandidate, aMarker );
    this.fAddSiblings( faCandidate, aMarker );
    if( !bOwnAbsent ){ this.fAddStale( faCandidate, aMarker );}
    return Array.from( aaCandidate.values())
      .filter(( aCandidate ) => (
        this.evidence.asPathImpl.has( aCandidate.sPath )
        && !fbPathSpaced( aCandidate.sPath )
      ))
      .map(( aCandidate ) => ({
        ...aCandidate,
        rScore: this.frScore( aCandidate ),
        vsEvidence: fvsEvidenceForCandidate( aCandidate )
      }))
      .sort( fzCompareCandidate );
  }

  fbUntested( aMarker ){
    return this.fvaCallProving( aMarker ).length === 0;
  }
}

// @implements s-qzz9rq
// @implements s-qzbfo6
// #im-279b8224
// @tested-by #it-1mhv1c
// @tested-by #it-ebq2bg
// @tested-by #ut-6lp5a0
const fzCompareCandidate = ( aA, aB ) => (
  Number( aB.sStale !== null ) - Number( aA.sStale !== null )
  || aB.rScore - aA.rScore
  || ( aA.sPath < aB.sPath ? -1 : aA.sPath > aB.sPath ? 1 : 0 )
);

module.exports = { Proposer, fzCompareCandidate, fbPathSpaced };
