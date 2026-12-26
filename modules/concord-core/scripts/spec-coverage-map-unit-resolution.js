"use strict";

const fvsSortedUnique = ( vs ) => Array.from( new Set( vs )).sort();

const fvaCallInnermost = ( vaPlace, nLine ) => {
  const vaMatch = vaPlace.filter(( aPlace ) => (
    aPlace.nLineFirst <= nLine && nLine <= aPlace.nLineLast
  ));
  return vaMatch.filter(( aPlace ) => !vaMatch.some(( aOther ) => (
    aPlace !== aOther
    && aPlace.aCall.nStart <= aOther.aCall.nStart
    && aPlace.aCall.nEnd >= aOther.aCall.nEnd
    && (
      aPlace.aCall.nStart < aOther.aCall.nStart
      || aPlace.aCall.nEnd > aOther.aCall.nEnd
    )
  )));
};

// @implements s-wnf4e0
// @implements s-pyrun8
// #im-f40908bb
// @tested-by #it-bwea2r
// @tested-by #ut-bs51ei
// @tested-by #ut-pyln01
// @tested-by #ut-pyln02
const faCallForUnit = ( aUnit, aSource ) => {
  if( aUnit.sName === null ){ return null;}
  const vaPlace = aSource?.vaPlace || [];
  if( Number.isInteger( aUnit.nSourceLine )
    && !Number.isInteger( aUnit.nSourceColumn )){
    const vaMatchStart = vaPlace.filter(( aPlace ) => (
      aPlace.nLineFirst === aUnit.nSourceLine
    ));
    if( vaMatchStart.length === 1 ){ return vaMatchStart[ 0 ].aCall;}
    if( vaMatchStart.length > 1 ){ return null;}
    const vaMatchDeclaration = Array.from( new Set( vaPlace
      .filter(( aPlace ) => aPlace.aCall?.nLine + 1 === aUnit.nSourceLine )
      .map(( aPlace ) => aPlace.aCall )));
    return vaMatchDeclaration.length === 1 ? vaMatchDeclaration[ 0 ] : null;
  }
  if( Number.isInteger( aUnit.nSourceLine )
    && Number.isInteger( aUnit.nSourceColumn ) ){
    const vaMatch = vaPlace.filter(( aPlace ) => (
      aPlace.nLineFirst === aUnit.nSourceLine
      && aPlace.nColumnFirst === aUnit.nSourceColumn
    ));
    if( vaMatch.length === 1 ){ return vaMatch[ 0 ].aCall;}
    const vnLineStart = aSource?.vnLineStart || [];
    const nLineStart = vnLineStart[ aUnit.nSourceLine - 1 ];
    if( !Number.isInteger( nLineStart )){ return null;}
    const nOffset = nLineStart + aUnit.nSourceColumn - 1;
    const vaContaining = vaPlace.filter(( aPlace ) => (
      aPlace.nOffsetFirst <= nOffset && nOffset < aPlace.nOffsetAfter
    ));
    return vaContaining.length === 1 ? vaContaining[ 0 ].aCall : null;
  }
  for( const nLine of aUnit.vnLineFrame.slice().reverse()){
    const vaInnermost = fvaCallInnermost( vaPlace, nLine );
    if( vaInnermost.length === 1 ){ return vaInnermost[ 0 ].aCall;}
    if( vaInnermost.length > 1 ){ return null;}
  }
  return null;
};

const favaCallRanForPath = ( vaUnit, vaCallForUnit ) => {
  const aasCall = new Map();
  vaUnit.forEach(( aUnit, n ) => {
    if( vaCallForUnit[ n ] === null ){ return;}
    const asCall = aasCall.get( aUnit.sPathTest ) || new Set();
    asCall.add( vaCallForUnit[ n ]);
    aasCall.set( aUnit.sPathTest, asCall );
  });
  return new Map( Array.from( aasCall.entries()).map(( tEntry ) => [
    tEntry[ 0 ], Array.from( tEntry[ 1 ])
  ]));
};

const fvaCallForFile = ( sPathTest, avaCallRan, aTestIndex ) => (
  avaCallRan.get( sPathTest )
  || ( aTestIndex.get( sPathTest )?.vaPlace || [])
    .map(( aPlace ) => aPlace.aCall )
);

const faUnitResolved = ( aUnit, aCall, vaCallFile ) => {
  const vaCall = aCall === null
    ? aUnit.sName === null ? vaCallFile : []
    : [ aCall ];
  return {
    sSuite: aUnit.sSuite,
    sPathTest: aUnit.sPathTest,
    sName: aUnit.sName,
    sTag: aCall?.sUnitId ? "#" + aCall.sUnitId : null,
    sKind: aCall?.sTestKind || null,
    bAttributionIncomplete: aUnit.bAttributionIncomplete === true,
    aCall,
    vaCall,
    sLabel: aCall === null
      ? aUnit.sName === null
        ? aUnit.sPathTest + "  (every test in the file)"
        : aUnit.sPathTest + "  (unmapped test invocation: "
          + aUnit.sName + ")"
      : aUnit.sPathTest + ":" + ( aCall.nLine + 1 ) + "  " + aCall.sName,
    vsIdStmt: fvsSortedUnique( vaCall.flatMap(( aC ) => (
      aC.vaStmt.map(( aStmt ) => aStmt.sId )
    ))),
    vsOwner: fvsSortedUnique(
      vaCall.flatMap(( aC ) => Array.from( aC.asOwner ))
    )
  };
};

module.exports = {
  faCallForUnit, favaCallRanForPath, fvaCallForFile, faUnitResolved
};
