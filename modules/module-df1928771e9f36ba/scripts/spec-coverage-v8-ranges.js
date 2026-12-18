"use strict";

const { ffnUnitForKey } = require( "./spec-coverage-v8-unit-key.js" );

// @implements s-l8hvhd
// #im-6017f1d5
// @tested-by #ut-dfvjqg
const fvnOffsetForPos = ( vaPos, vnLineStart ) => vaPos.map(( aPos ) => (
  vnLineStart[ aPos.line - 1 ] + aPos.column
));

const fnCompareRange = ( aA, aB ) => (
  aA.startOffset - aB.startOffset || aB.endOffset - aA.endOffset
);

const fvzCountForOffsets = ( vnOffset, vaFunction ) => {
  const vaRange = ( Array.isArray( vaFunction ) ? vaFunction : [])
    .filter(( aFunction ) => aFunction && Array.isArray( aFunction.ranges ))
    .flatMap(( aFunction ) => aFunction.ranges )
    .sort( fnCompareRange );
  const vnStmt = vnOffset.map(( nOffset, nStmt ) => nStmt )
    .sort(( nA, nB ) => vnOffset[ nA ] - vnOffset[ nB ]);
  const vz = vnOffset.map(() => 0 );
  const vaOpen = [];
  const fCloseBefore = ( nOffset ) => {
    while(
      vaOpen.length > 0 && vaOpen[ vaOpen.length - 1 ].endOffset <= nOffset
    ){
      vaOpen.pop();
    }
  };
  let nRange = 0;
  vnStmt.forEach(( nStmt ) => {
    const nOffset = vnOffset[ nStmt ];
    while(
      nRange < vaRange.length && vaRange[ nRange ].startOffset <= nOffset
    ){
      fCloseBefore( vaRange[ nRange ].startOffset );
      vaOpen.push( vaRange[ nRange ]);
      nRange += 1;
    }
    fCloseBefore( nOffset );
    vz[ nStmt ] = vaOpen.length === 0 ? 0 : vaOpen[ vaOpen.length - 1 ].count;
  });
  return vz;
};

module.exports = { fvnOffsetForPos, fvzCountForOffsets, ffnUnitForKey };
