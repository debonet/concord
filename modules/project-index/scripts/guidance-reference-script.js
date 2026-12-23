"use strict";

const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

// @implements s-1q7c5m
// @implements s-aw5cvb
// #im-aa8bc416
// @tested-by #ut-yu0mms
const faGuidanceReferenceForScript = ({
  faLanguageForPath = () => null,
  ftCommentsForCiter,
  faFollowsAt
} = {}) => ( aScript ) => {
  const vnLineStart = fvnLineStart( aScript.sText.split( "\n" ));
  const aLanguage = faLanguageForPath( aScript.sPath, aScript.sText );
  const [ vnLine, vnBlock ] = ftCommentsForCiter
    ? ftCommentsForCiter( aScript )
    : aLanguage === null ? [ [], [] ] : aLanguage.ftComments( aScript );
  return vnLine
    .map(( n ) => faFollowsAt( aScript, vnLineStart, n, false ))
    .concat( vnBlock.map(( n ) => faFollowsAt(
      aScript, vnLineStart, n, true
    )))
    .filter( Boolean )
    .sort(( aA, aB ) => aA.nLine - aB.nLine );
};

module.exports = { faGuidanceReferenceForScript };
