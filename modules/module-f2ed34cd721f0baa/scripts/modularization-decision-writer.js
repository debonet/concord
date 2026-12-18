"use strict";

const path = require( "path" );
const { sDecisionDir } = require( "./modularization-state-common.js" );
const { fzWriteJsonAtomic } = require( "./modularization-json.js" );

// @implements s-m4x8tx
// @tested-by #ut-7x5m2b
// #im-a91c34cb
const fzWriteDecision = ( sRoot, aRecord ) => {
  fzWriteJsonAtomic( sRoot,
    path.join( sDecisionDir, aRecord.id + ".json" ), aRecord );
};

module.exports = { fzWriteDecision };
