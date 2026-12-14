"use strict";

const { fsPlace } = require( "./observation-shared.js" );

// @implements s-cz0mnp
// @tested-by #ut-9yps1j
// #im-11abf367
const fvsLineForObservation = ( aObs, aKit ) => [
  fsPlace( aObs ) + "  " + ( aObs.sId || "placeholder" ) + "  "
  + aKit.fsWords( aObs.sTitle ) + "  " + aObs.sStatus + "  cited "
  + aObs.cCited
].concat( aObs.vaHold.map(( aHold ) => (
  "  " + aHold.sId + "  " + aHold.vsWhy.join( ", " )
)));

module.exports = { fvsLineForObservation };
