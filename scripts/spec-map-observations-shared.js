"use strict";

// @implements s-uhmye6
// #im-10a0e274
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #ut-sbg5t6
const reCitation = /\[(o-[a-z0-9]{6})\]/g;
const sCitationOpen = "[o-";
const sClassComment = "m";

const fsPlace = ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine;

const fzComparePlace = ( aA, aB ) => (
  Number( aA.sPath > aB.sPath ) - Number( aA.sPath < aB.sPath )
  || aA.nLine - aB.nLine
  || aA.nPos - aB.nPos
);

const fazCount = ( vs ) => vs.reduce(( az, s ) => (
  az.set( s, ( az.get( s ) || 0 ) + 1 )
), new Map());

module.exports = {
  reCitation, sCitationOpen, sClassComment, fsPlace, fzComparePlace, fazCount
};
