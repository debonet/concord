"use strict";

// @implements s-ddknwk
// @tested-by #ut-xy5zfo
// #im-e11d586a
const fvsUntracedBashCommand = ( sTrace ) => sTrace.split( "\n" )
  .map(( sLine ) => sLine.match( /__CONCORD_COV__.*?__ (.*)$/ )?.[ 1 ])
  .filter(( sCommand ) => sCommand !== undefined )
  .filter(( sCommand ) => (
    /(?:^|\s)env\s+(?:-i|--ignore-environment)(?:\s|$)/.test( sCommand )
      && /\b(?:bash|sh)\b/.test( sCommand )
    || /(?:^|\s)env\s+.*(?:-u\s+BASH_ENV|--unset=BASH_ENV)/.test( sCommand )
      && /\b(?:bash|sh)\b/.test( sCommand )
  ));

module.exports = { fvsUntracedBashCommand };
