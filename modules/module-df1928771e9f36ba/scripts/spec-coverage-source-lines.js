"use strict";

const { fvaPosStmtForSource } = require( "./spec-coverage-source-map.js" );
const fCreateBash = require( "../../module-4a54c738331d3656/scripts/languages/bash.js" );

// @implements s-qqyciz
// #im-ba76190b
// @tested-by #ut-grxwh8
// @tested-by #it-l4pi5d
const fvnLineExecutable = ( sText, sPath ) => fCreateBash.fbCanReadPath(
  sPath, sText
  )
  ? fCreateBash.fvnExecutableLineBash( sText )
  : Array.from( new Set(
    fvaPosStmtForSource( sText, sPath ).map(( aPos ) => aPos.line )
  )).sort(( nA, nB ) => nA - nB );

module.exports = { fvnLineExecutable };
