"use strict";

// @implements s-ns2gme
// @tested-by #ut-8pw3sr
// #im-4ce686a4
const fsLineForCall = ( aCall, sLabel ) => (
  aCall.sPath + ":" + ( aCall.nLine + 1 ) + "  " + sLabel + aCall.sName
);

module.exports = { fsLineForCall };
