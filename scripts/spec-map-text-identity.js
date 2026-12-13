"use strict";

const crypto = require( "crypto" );
const { fsHashForBytes } = require( "./spec-map-artifact-byte-identity.js" );

// @implements s-3bftr3
// @implements s-qln1ta
// @tested-by #it-x2za6w
// @tested-by #it-iw4p0w
// @tested-by #it-mg9k2a
// @tested-by #ut-xplohv
// #im-65638239
const fsNormal = ( sText ) => sText.replace( /\s+/g, " " ).trim();

// @implements s-rapf8f
// @implements s-g8r0ur
// @implements s-qln1ta
// #im-242e1386
// @tested-by #it-x2za6w
// @tested-by #it-iw4p0w
// @tested-by #it-dw9zix
// @tested-by #it-gwlwsx
// @tested-by #it-8w2he4
// @tested-by #ut-g5ily8
const fsHashForText = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

module.exports = { fsNormal, fsHashForText, fsHashForBytes };
