"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { sDecisionDir, asDisposition, reId, reHash, reMotiveId, fss } = require(
  "./modularization-state-common.js"
);

// @implements s-yz6h5a
// @implements s-vbfb1e
// @tested-by #ut-9d5m2b
// @tested-by #ut-pdr7q1
// @tested-by #ut-rdir01
// #im-db3d6151
const faReadDecisions = ( sRoot ) => {
  const sDir = path.join( sRoot, sDecisionDir );
  if( !fs.existsSync( sDir )){ return { sProblem: null, maRecord: new Map() }; }
  let vsFile;
  try { vsFile = fs.readdirSync( sDir ).filter(( sFile ) => sFile.endsWith( ".json" )).sort(); }
  catch( e ){ return { sProblem: `${sDir}: ${e.message}`, maRecord: new Map() }; }
  const maRecord = new Map();
  for( const sFile of vsFile ){
    const sPath = path.join( sDir, sFile );
    let aRecord;
    try { aRecord = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
    catch( e ){ return { sProblem: `${sPath}: invalid or unreadable JSON (${e.message})`, maRecord }; }
    const bScopeWell = aRecord?.scope !== undefined
      && typeof aRecord.scope.kind === "string"
      && Array.isArray( aRecord.scope.affected_paths )
      && aRecord.scope.affected_paths.length > 0
      && aRecord.scope.affected_paths.every(( sPathItem ) => (
        typeof sPathItem === "string" && sPathItem.length > 0
      ))
      && JSON.stringify( aRecord.scope.affected_paths ) === JSON.stringify(
        fss( aRecord.scope.affected_paths )
      );
    const bIntentPair = aRecord?.intent_id !== undefined
      && reMotiveId.test( aRecord.intent_id ) && bScopeWell;
    if( !aRecord || ![ 1, 2 ].includes( aRecord.version )
      || ( aRecord.version === 2 && !bIntentPair )
      || ( aRecord.intent_id !== undefined && !bIntentPair )
      || !reId.test( aRecord.id || "" )
      || sFile !== aRecord.id + ".json"
      || !reHash.test( aRecord.evidence_fingerprint || "" )
      || !asDisposition.has( aRecord.disposition )
      || typeof aRecord.note !== "string" || !aRecord.note.trim()
      || typeof aRecord.reviewed_at !== "string"
      || Number.isNaN( Date.parse( aRecord.reviewed_at ))
      || ( aRecord.disposition === "defer-and-ask-later"
        && ( typeof aRecord.head !== "string" || !aRecord.head ))
    ){
      return { sProblem: `${sPath}: invalid modularization decision record`, maRecord };
    }
    maRecord.set( aRecord.id, aRecord );
  }
  return { sProblem: null, maRecord };
};

module.exports = { faReadDecisions };
