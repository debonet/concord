"use strict";

const { faTreeData } = require( "./tree-data.js" );

const fnLastLine = ( sText, nLine ) => nLine
  + Math.max( 0, sText.replace( /\r/g, "" ).trimEnd().split( "\n" ).length - 1 );

const faEntry = ( sId, sPath, nLine, nEndLine, sText ) => ({
  sId, sPath, nLine, nEndLine, sText
});

// @implements s-20r89c
// @implements s-hp8jms
// @tested-by #it-ndz32w
// @tested-by #ut-s53rgv
// #im-ba18a057
const faIndex = ( aProject, aIdentity, fTree = faTreeData ) => {
  const aModel = aProject.aModel;
  const vaEntry = [];
  ( aModel.vaMarker || []).filter(( aMarker ) => (
    typeof aMarker.sId === "string" && !aMarker.bMalformed
  )).forEach(( aMarker ) => {
    const sText = aMarker.sTextRaw || "";
    vaEntry.push( faEntry(
      "#" + aMarker.sId, aMarker.sPath, aMarker.nLine,
      fnLastLine( sText, aMarker.nLine ), sText
    ));
  });
  ( fTree( aModel ).vaNode || [])
    .filter(( aNode ) => [ "impl", "tu" ].includes( aNode.sType ))
    .forEach(( aNode ) => {
      const sId = aNode.sType === "impl"
        ? aNode.sKey : "#" + aNode.sKey;
      const nLine = aNode.nLine || 1;
      const sText = aNode.sText || "";
      vaEntry.push( faEntry(
        sId, aNode.sPath, nLine,
        aNode.nEndLine || fnLastLine( sText, nLine ), sText
      ));
    });
  const maId = new Map();
  vaEntry.forEach(( aEntry ) => {
    const va = maId.get( aEntry.sId ) || [];
    va.push( aEntry );
    maId.set( aEntry.sId, va );
  });
  return {
    ...aIdentity, sRoot: aProject.reader.sDirRoot,
    vaById: Array.from( maId, ([ sId, va ]) => [
      sId, va.sort(( aA, aB ) => (
        aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
      ))
    ])
  };
};

const faEntries = ( aIndex ) => ( aIndex?.vaById || []).flatMap(( aPair ) => aPair[ 1 ]);

const faGroupEntries = ( vaEntry ) => {
  const maId = new Map();
  vaEntry.forEach(( aEntry ) => {
    const va = maId.get( aEntry.sId ) || [];
    va.push( aEntry );
    maId.set( aEntry.sId, va );
  });
  return Array.from( maId, ([ sId, va ]) => [
    sId, va.sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ))
  ]);
};

const fbInputSame = ( aA, aB ) => aA !== undefined && aB !== undefined
  && aA.sSize === aB.sSize && aA.sMtimeNs === aB.sMtimeNs
  && aA.sSidecarPath === aB.sSidecarPath
  && aA.sSidecarSize === aB.sSidecarSize
  && aA.sSidecarMtimeNs === aB.sSidecarMtimeNs;

const fbSameStat = ( aA, aB ) => aA !== null && aB !== null
  && ( aA.sStatPath || aA.sPath ) === aB.sPath && aA.sSize === aB.sSize
  && aA.sMtimeNs === aB.sMtimeNs && aA.bDirectory === aB.bDirectory;

const faMergeChangedFiles = ( aOld, aFresh ) => {
  if( aOld?.nIndexVersion !== aFresh.nIndexVersion || aOld.sRoot !== aFresh.sRoot ){
    return aFresh;
  }
  const maOldFile = new Map( aOld.vaFile.map(( aFile ) => [ aFile.sPath, aFile ]));
  const maNewFile = new Map( aFresh.vaFile.map(( aFile ) => [ aFile.sPath, aFile ]));
  const fbGlobal = !fbSameStat( aOld.aSettings, aFresh.aSettings )
    || aOld.sParserFingerprint !== aFresh.sParserFingerprint
    || JSON.stringify( aOld.vaParser ) !== JSON.stringify( aFresh.vaParser )
    || JSON.stringify( aOld.vaDirs ) !== JSON.stringify( aFresh.vaDirs );
  const asChanged = new Set();
  maNewFile.forEach(( aFile, sPath ) => {
    if( !fbInputSame( maOldFile.get( sPath ), aFile )){ asChanged.add( sPath );}
  });
  const asRemoved = new Set(
    Array.from( maOldFile.keys()).filter(( sPath ) => !maNewFile.has( sPath ))
  );
  const vaKeep = fbGlobal ? [] : faEntries( aOld ).filter(( aEntry ) => (
    !asChanged.has( aEntry.sPath ) && !asRemoved.has( aEntry.sPath )
  ));
  const vaFresh = faEntries( aFresh ).filter(( aEntry ) => (
    fbGlobal || asChanged.has( aEntry.sPath ) || !maOldFile.has( aEntry.sPath )
  ));
  return { ...aFresh, vaById: faGroupEntries( vaKeep.concat( vaFresh )) };
};

module.exports = { faIndex, faMergeChangedFiles, fbSameStat };
