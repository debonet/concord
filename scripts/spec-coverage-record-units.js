"use strict";

const nUnitFile = require( "./spec-coverage-collect.js" ).nUnitFile;

// @implements s-wnf4e0
// #im-a0d8c4f8
// @tested-by #ut-qzv065
const ftUnitsForRecords = ( vaRecord ) => {
  const vaUnit = [];
  const vvnUnitGlobal = vaRecord.map(( aRecord ) => {
    const nFile = vaUnit.length;
    vaUnit.push({
      sSuite: aRecord.sSuite,
      sPathTest: aRecord.sPathTest,
      sName: null,
      vnLineFrame: []
    });
    const anUnitForCallsite = new Map();
    const vnTestUnit = [];
    aRecord.vaTest.forEach(( aTest ) => {
      const bHasCallsite = Number.isInteger( aTest.nSourceLine )
        && Number.isInteger( aTest.nSourceColumn );
      const sCallsite = bHasCallsite
        ? aTest.nSourceLine + ":" + aTest.nSourceColumn
        : null;
      const nExisting = sCallsite === null
        ? undefined
        : anUnitForCallsite.get( sCallsite );
      if( nExisting !== undefined ){
        vnTestUnit.push( nExisting );
      }
      else{
        const nUnit = vaUnit.length;
        vaUnit.push({ sSuite: aRecord.sSuite, sPathTest: aRecord.sPathTest,
          ...aTest });
        vnTestUnit.push( nUnit );
        if( sCallsite !== null ){
          anUnitForCallsite.set( sCallsite, nUnit );
        }
      }
    });
    return [ nFile, vnTestUnit ];
  });
  return [ vaUnit, vvnUnitGlobal ];
};

const faasnUnitForLine = ( vaRecord, vvnUnitGlobal ) => {
  const aasnForPath = new Map();
  vaRecord.forEach(( aRecord, nRecord ) => {
    const [ nFile, vnTestUnit ] = vvnUnitGlobal[ nRecord ];
    Object.entries( aRecord.aFile ).forEach(([ sPath, aFile ]) => {
      const aasn = aasnForPath.get( sPath ) || new Map();
      aFile.vnLine.forEach(( nLine ) => {
        if( !aasn.has( nLine )){ aasn.set( nLine, new Set());}
      });
      Object.entries( aFile.avnUnitForLine ).forEach(([ sLine, vnUnit ]) => {
        const asn = aasn.get( Number( sLine )) || new Set();
        vnUnit.forEach(( nUnit ) => (
          asn.add( nUnit === nUnitFile
            ? nFile
            : ( vnTestUnit[ nUnit ] ?? nFile + 1 + nUnit )
          )
        ));
        aasn.set( Number( sLine ), asn );
      });
      aasnForPath.set( sPath, aasn );
  });});
  return aasnForPath;
};

module.exports = { ftUnitsForRecords, faasnUnitForLine };
