"use strict";

const { nUnitFile } = require( "./spec-coverage-collect.js" );

// @implements s-wnf4e0
// #im-0bf2beb2
// @tested-by #it-tue43h
// @tested-by #ut-xlbss8
const ffnUnitForKey = ( aRecord ) => {
  const anUnitForKey = new Map();
  const anUnitForSourceLine = new Map();
  aRecord.vaTest.forEach(( aTest, nTest ) => {
    if( aTest.nKey !== null && aTest.nKey !== undefined ){
      anUnitForKey.set( aTest.nKey, nTest );
    }
    if( Number.isInteger( aTest.nSourceLine )){
      anUnitForSourceLine.set( aTest.nSourceLine, nTest );
    }
  });
  return ( aSpawn ) => (
    aRecord.bWindow && Number.isInteger( aSpawn.nSourceLine )
      && anUnitForSourceLine.has( aSpawn.nSourceLine )
      ? anUnitForSourceLine.get( aSpawn.nSourceLine )
      : aRecord.bWindow && anUnitForKey.has( aSpawn.nKey )
        ? anUnitForKey.get( aSpawn.nKey )
        : nUnitFile
  );
};

module.exports = { ffnUnitForKey };
