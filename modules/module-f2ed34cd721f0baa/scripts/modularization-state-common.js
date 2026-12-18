"use strict";

const path = require( "path" );

const sDecisionDir = ".concord/module-proposal-decisions";
const asDisposition = new Set([
  "acted-upon", "will-not-act-upon", "defer-and-ask-later"
]);
const reId = /^mod-[a-f0-9]{16}$/;
const reHash = /^[a-f0-9]{64}$/;
const reMotiveId = /^m-[a-z0-9]{6}$/;
const fss = ( vaValue ) => Array.from( new Set( vaValue.filter( Boolean ))).sort();
const faScope = ( aRecommendation ) => ({
  kind: aRecommendation.kind,
  affected_paths: fss( aRecommendation.affected_paths || [] )
});
const fsScopeKey = ( aScope ) => JSON.stringify([
  aScope.kind, fss( aScope.affected_paths || [] )
]);
const fsDecisionPath = ( sRoot, sId ) => path.join(
  sRoot, sDecisionDir, sId + ".json"
);

module.exports = {
  sDecisionDir, asDisposition, reId, reHash, reMotiveId, fss,
  faScope, fsScopeKey, fsDecisionPath
};
