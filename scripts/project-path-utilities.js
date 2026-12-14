"use strict";

const path = require( "path" );

// @implements s-jughkk
// @tested-by #ut-citq6w
// #im-af05e1d2
const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

module.exports = { fsPosix };
