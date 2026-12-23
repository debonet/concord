"use strict";

const crypto = require( "crypto" );

const cClaimTokenFrequencyMax = 64;
const cPairForClaimMax = 8;
const cSharedTermMax = 8;
const reCamelBoundary = /([a-z0-9])([A-Z])/g;
const reToken = /[\p{L}\p{N}]+/gu;

const fnCompare = ( xA, xB ) => xA < xB ? -1 : xA > xB ? 1 : 0;

const fnCompareClaim = ( aA, aB ) => (
  fnCompare( aA.sPath, aB.sPath )
  || aA.nLine - aB.nLine
  || fnCompare( aA.sId, aB.sId )
);

const fnCompareIdentity = ( aA, aB ) => (
  fnCompare( aA.sId, aB.sId ) || fnCompare( aA.sText, aB.sText )
);

// @implements s-g0vx2v
// #im-c577130e
// @tested-by #it-ivpli6
// @tested-by #ut-3m8oys
const fvsToken = ( sText ) => Array.from(
  new Set(
    sText.replace( reCamelBoundary, "$1 $2" )
      .toLowerCase()
      .match( reToken ) || []
  )
);

// @implements s-axobha
// @tested-by #ut-gqn1xc
// #im-6e1d17ef
const fnComparePair = ( aA, aB ) => (
  aB.nScore - aA.nScore
  || fnCompareClaim( aA.aFirst, aB.aFirst )
  || fnCompareClaim( aA.aSecond, aB.aSecond )
);

// @implements s-490dus
// @implements s-9zm2bs
// @implements s-of7uc3
// @implements s-run5j3
// @implements s-x5iowz
// @implements s-rh8mff
// @implements s-iixdd3
// @implements s-b97pxb
// @implements s-0m6mra
// @implements s-j84nl9
// @implements s-mo4ncx
// #im-3fc35044
// @tested-by #it-scat3g
// @tested-by #it-ivpli6
// @tested-by #it-dkeoca
// @tested-by #ut-44reo9
const faCandidatePairs = ( vaClaimInput ) => {
  const vaClaim = vaClaimInput.map(( aClaim ) => ({
    ...aClaim,
    sId: String( aClaim.sId ),
    asToken: fvsToken( aClaim.sText ),
    asAnchor: Array.from( new Set( aClaim.asAnchor || [] )).sort()
  })).sort( fnCompareClaim );
  const nClaim = vaClaim.length;
  const maPosting = new Map();
  const maDocumentFrequency = new Map();
  vaClaim.forEach(( aClaim, nClaim ) => {
    aClaim.asToken.forEach(( sToken ) => {
      maDocumentFrequency.set( sToken, ( maDocumentFrequency.get( sToken ) || 0 ) + 1 );
      aClaim.asAnchor.forEach(( sAnchor ) => {
        const sKey = JSON.stringify([ sAnchor, sToken ]);
        if( !maPosting.has( sKey )){ maPosting.set( sKey, { sAnchor, sToken, anClaim: [] });}
        maPosting.get( sKey ).anClaim.push( nClaim );
      });
    });
  });

  const anNorm = new Array( nClaim ).fill( 0 );
  const maDot = new Map();
  const maSharedWeight = new Map();
  const maPairAnchor = new Map();
  maPosting.forEach(({ sAnchor, sToken, anClaim }) => {
    if( anClaim.length > cClaimTokenFrequencyMax ){ return;}
    const nWeight = Math.log( 1 + nClaim / maDocumentFrequency.get( sToken ));
    const nWeightSquared = nWeight * nWeight;
    anClaim.forEach(( nClaim ) => { anNorm[ nClaim ] += nWeightSquared;});
    for( let nFirst = 0; nFirst < anClaim.length; nFirst++ ){
      for( let nSecond = nFirst + 1; nSecond < anClaim.length; nSecond++ ){
        const nLeft = anClaim[ nFirst ], nRight = anClaim[ nSecond ];
        const sKey = nLeft + ":" + nRight;
        if( !maDot.has( sKey )){ maDot.set( sKey, new Map());}
        maDot.get( sKey ).set( sAnchor + "\0" + sToken, nWeightSquared );
        if( !maSharedWeight.has( sKey )){ maSharedWeight.set( sKey, new Map());}
        maSharedWeight.get( sKey ).set( sToken, nWeight );
        if( !maPairAnchor.has( sKey )){ maPairAnchor.set( sKey, new Set());}
        maPairAnchor.get( sKey ).add( sAnchor );
      }
    }
  });

  const maPair = new Map();
  maDot.forEach(( maTermDot, sKey ) => {
    const [ nFirst, nSecond ] = sKey.split( ":" ).map( Number );
    const nDenominator = Math.sqrt( anNorm[ nFirst ] * anNorm[ nSecond ] );
    const nDot = Array.from( maTermDot.values()).reduce(( nSum, n ) => nSum + n, 0 );
    const nScore = nDenominator === 0 ? 0 : nDot / nDenominator;
    if( nScore > 0 ){
      const asSharedTerms = Array.from( maSharedWeight.get( sKey ), ([ sToken, nWeight ]) => ({ sToken, nWeight }))
        .sort(( aA, aB ) => aB.nWeight - aA.nWeight || fnCompare( aA.sToken, aB.sToken ))
        .slice( 0, cSharedTermMax )
        .map(( aTerm ) => aTerm.sToken );
      const asAnchor = Array.from( maPairAnchor.get( sKey )).sort();
      maPair.set( sKey, {
        aFirst: vaClaim[ nFirst ],
        aSecond: vaClaim[ nSecond ],
        nScore,
        asSharedTerms,
        asAnchor
      });
    }
  });

  const avaForClaim = Array.from({ length: nClaim }, () => []);
  maPair.forEach(( aPair, sKey ) => {
    const [ nFirst, nSecond ] = sKey.split( ":" ).map( Number );
    avaForClaim[ nFirst ].push({ aPair, sKey, aOther: vaClaim[ nSecond ] });
    avaForClaim[ nSecond ].push({ aPair, sKey, aOther: vaClaim[ nFirst ] });
  });
  const asSelected = new Set();
  avaForClaim.forEach(( vaCandidate ) => {
    vaCandidate.sort(( aA, aB ) => (
      aB.aPair.nScore - aA.aPair.nScore
      || fnCompareClaim( aA.aOther, aB.aOther )
    )).slice( 0, cPairForClaimMax ).forEach(( aCandidate ) => {
      asSelected.add( aCandidate.sKey );
    });
  });
  return Array.from( asSelected, ( sKey ) => maPair.get( sKey ))
    .sort( fnComparePair );
};

// @implements s-32qvc5
// #im-73d85d1e
// @tested-by #it-scat3g
// @tested-by #ut-xifvv7
// @tested-by #ut-hashid
const fsConflictId = ( aPair ) => {
  const vaIdentity = [ aPair.aFirst, aPair.aSecond ]
    .slice().sort( fnCompareIdentity )
    .map(( aClaim ) => [ aClaim.sId, aClaim.sText ]);
  const sHash = crypto.createHash( "sha256" )
    .update( JSON.stringify( vaIdentity ) ).digest( "hex" ).slice( 0, 16 );
  return "conflict-" + sHash;
};

module.exports = {
  faCandidatePairs, fnComparePair, fvsToken, fsConflictId
};
