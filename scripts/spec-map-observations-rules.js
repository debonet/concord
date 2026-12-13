"use strict";

// @implements s-q5c85w
// @implements s-k7m8d0
// #im-0c2592ed
// @tested-by #it-70hbx1
// @tested-by #ut-l1cyvy
// @tested-by #ut-bg3ne3
const reLike = new RegExp(
  "(?<!\\d)\\d{4}-\\d{2}-\\d{2}(?!\\d)"
  + "|\\b(?:flake|flaky|red once)\\b",
  "gi"
);
const reRuling = /RULING \((?:CEO|architect)\)/;
const fvaLikeForLine = ( aFile, sLine, nLine ) => {
  if( reRuling.test( sLine )){ return [];}
  const vsMatch = Array.from( sLine.matchAll( reLike ), ( vs ) => vs[ 0 ]);
  return vsMatch.length === 0
    ? []
    : [{
      sPath: aFile.sPath,
      nLine: nLine + 1,
      sLine: aFile.sPath + ":" + ( nLine + 1 ) + "  " + vsMatch.join( ", " )
    }];
};

// @implements s-b6pwed
// #im-54d63877
// @tested-by #ut-7y1efz
const fvaLikeForRules = ( vaRules, aKit ) => vaRules.flatMap(( aFile ) => {
  if( aFile.sText === null ){
    return [{
      sPath: aFile.sPath, nLine: 0, sLine: aFile.sPath + "  (missing)"
    }];
  }
  const vsLine = aFile.sText.split( "\n" );
  const vsKind = aKit.fvsKindForLines( vsLine );
  return vsLine.flatMap(( sLine, nLine ) => (
    vsKind[ nLine ] === "fence" ? [] : fvaLikeForLine( aFile, sLine, nLine )
  ));
});

module.exports = { fvaLikeForLine, fvaLikeForRules };
