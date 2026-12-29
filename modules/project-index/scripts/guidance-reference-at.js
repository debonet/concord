"use strict";

const { fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const {
  sDirectiveSentinel, fsDirectiveLine
} = require( "../../language-readers/scripts/directive-comment-sentinel.js" );
const { aFollowsSyntax } = require( "./guidance-reference-syntax.js" );

const faGuidanceReferenceAt = () => {
  const {
    reText: reFollowsText, reLine: reFollowsLine,
    reBlock: reFollowsBlock, reLoose: reFollowsLoose
  } = aFollowsSyntax;
  const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );

  // @implements s-8m4p2v
  // @implements s-4q7j6n
  // #im-bf176681
  // @tested-by #ut-nrcpa4
  return ( aFile, vnLineStart, nComment, bBlock ) => {
    const nLine = fnLineAt( vnLineStart, nComment );
    const sLine = aFile.sText.slice(
      vnLineStart[ nLine ], vnLineStart[ nLine + 1 ] - 1
    );
    const nColumn = nComment - vnLineStart[ nLine ];
    const sDirective = fsDirectiveLine( sLine, nColumn );
    const sAfter = sDirective.slice( nColumn + sDirectiveSentinel.length );
    if( !reFollowsText.test( sAfter )){ return null;}
    const vsWell = sDirective.match( bBlock ? reFollowsBlock : reFollowsLine );
    const vsLoose = sAfter.match( reFollowsLoose );
    return {
      sPath: fsPosix( aFile.sPath ),
      nLine: nLine + 1,
      sText: sLine.trim(),
      bWell: vsWell !== null,
      sId: vsLoose === null ? "" : vsLoose[ 1 ],
      sHash: vsLoose === null ? "" : vsLoose[ 2 ]
    };
  };
};

module.exports = { faGuidanceReferenceAt };
