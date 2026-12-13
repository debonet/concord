"use strict";

const path = require( "path" );
const { sDecisionDir } = require( "./modularization-state-common.js" );
const { fzWriteJsonAtomic } = require( "./modularization-json.js" );

// @implements s-zlyab9
// @tested-by #it-jkgwre
// @tested-by #ut-5rai3b
// #im-a91c34cb
const fzWriteDecision = ( sRoot, aRecord ) => {
  fzWriteJsonAtomic( sRoot,
    path.join( sDecisionDir, aRecord.id + ".json" ), aRecord );
};

module.exports = { fzWriteDecision };
