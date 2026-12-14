"use strict";

const { fvaEntryForFile } = require( "./observation-entries.js" );
const { faEditForEntry } = require( "./observation-assignment-entry.js" );
const { fsTextEdited } = require( "./observation-assignment-text.js" );

// @implements s-hxmtfy
// @implements s-6v4k2m
// @implements s-7gqzpb
// #im-2fca306f
// @tested-by #ut-gkylch
// @tested-by #it-d207sp
const faAssignObservations = ( aFile, fsIdNew, aKit ) => {
  const vaEdit = fvaEntryForFile( aFile, aKit )
    .filter(( aEntry ) => aEntry.sReason === null )
    .map(( aEntry ) => faEditForEntry( aEntry, fsIdNew, aKit ))
    .filter( Boolean );
  return {
    bChanged: vaEdit.length > 0,
    sText: fsTextEdited( aFile.sText, vaEdit ),
    vsLine: vaEdit.flatMap(( aEdit ) => aEdit.vsLine )
  };
};

module.exports = { faAssignObservations };
