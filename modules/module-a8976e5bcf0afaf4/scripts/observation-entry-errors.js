"use strict";

const { fsPlace } = require( "./observation-shared.js" );

// @implements s-cz0mnp
// #im-810e2945
// @tested-by #ut-u4gkzg
const faEntryBad = ( aEntry, aKit ) => ({
  ...aEntry,
  sLine: fsPlace( aEntry ) + "  " + aKit.fsWords( aEntry.sHeading ) + "  ("
    + aEntry.sReason + ")"
});

module.exports = { faEntryBad };
