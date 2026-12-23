"use strict";

// @implements s-q1vbs8
// #im-ab2a41d5
// @tested-by #ut-w4x6qi
const fsTextEdited = ( sText, vaEdit ) => vaEdit
  .slice()
  .sort(( aA, aB ) => aB.aEntry.nOffset - aA.aEntry.nOffset )
  .reduce(( sAcc, aEdit ) => (
    sAcc.slice( 0, aEdit.aEntry.nOffset ) + aEdit.sToken
    + sAcc.slice( aEdit.aEntry.nOffset + aEdit.aEntry.sToken.length )
  ), sText );

module.exports = { fsTextEdited };
