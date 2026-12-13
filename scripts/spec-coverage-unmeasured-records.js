"use strict";

const { nUnitFile, fnCompareUnmeasured } = require( "./spec-coverage-collect.js" );

// @implements s-t0k0n2
// #im-2cfc005d
// @tested-by #it-l5xwgs
// @tested-by #ut-ift1rc
const fvaUnmeasuredForRecords = ( vaRecord, vvnUnitGlobal ) => {
  const aaEntryForKey = new Map();
  vaRecord.forEach(( aRecord, nRecord ) => {
    const [ nFile, vnTestUnit ] = vvnUnitGlobal[ nRecord ];
    ( aRecord.vaUnmeasured || []).forEach(( aEntry ) => {
      const sKey = aEntry.sKind + "\0" + aEntry.sText;
      const aGlobal = aaEntryForKey.get( sKey )
        || { sKind: aEntry.sKind, sText: aEntry.sText, asnUnit: new Set() };
      aEntry.vnUnit.forEach(( nUnit ) => aGlobal.asnUnit.add(
        nUnit === nUnitFile
          ? nFile
          : ( vnTestUnit[ nUnit ] ?? nFile + 1 + nUnit )
      ));
      aaEntryForKey.set( sKey, aGlobal );
  });});
  return Array.from( aaEntryForKey.values())
    .map(( aGlobal ) => ({
      sKind: aGlobal.sKind,
      sText: aGlobal.sText,
      vnUnit: Array.from( aGlobal.asnUnit ).sort(( nA, nB ) => nA - nB )
    }))
    .sort( fnCompareUnmeasured );
};

module.exports = { fvaUnmeasuredForRecords };
