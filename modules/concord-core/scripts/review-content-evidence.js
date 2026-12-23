"use strict";

const crypto = require( "crypto" );

// @implements s-emf3el
// #im-fbcc716d
// @tested-by #it-7kznj6
// @tested-by #ut-9nnmco
const fsEvidenceHash = ( aEvidence ) => crypto.createHash( "sha256" )
  .update( JSON.stringify( aEvidence )).digest( "hex" );

// @implements s-emf3el
// #im-5c29e026
// @tested-by #ut-50zi4f
const fsReviewId = ( aMarker, aEvidence = {} ) => "content-" + crypto.createHash( "sha256" )
  .update( JSON.stringify([
    aMarker.sType, aMarker.sId || aMarker.sIdPart,
    fsEvidenceHash( aEvidence )
  ])).digest( "hex" ).slice( 0, 16 );

module.exports = { fsReviewId, fsEvidenceHash };
