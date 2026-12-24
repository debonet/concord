"use strict";

const { fvtSpanForText } = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );

const cTermMin = 3;
const reQuoted = /"([^"]*)"/g;

// @implements s-6k9r3m
// @tested-by #ut-9uda3q
// #im-ff889201
// @tested-by #ut-9uda3q
const fvsTermForText = ( sText ) => {
  const vsSpan = fvtSpanForText( sText ).map(( tSpan ) => (
    sText.slice( tSpan[ 0 ] + tSpan[ 2 ], tSpan[ 1 ]).trim()
  ));
  const vsQuoted = Array.from(
    sText.matchAll( reQuoted ), ( vsGroup ) => vsGroup[ 1 ]
  );
  return Array.from( new Set( vsSpan.concat( vsQuoted ))).filter(( sTerm ) => (
    sTerm.length >= cTermMin
  ));
};

module.exports = { fvsTermForText };
