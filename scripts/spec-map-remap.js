"use strict";

const faRemapOperation = ({
  faModel, fvsPreflightImplementationIdentity, faRoots, fasBodyTaken, IdMinter,
  fvaEditForSpec, fsPosix, faReplaceForEdit, fvaReplaceForInclusions,
  fsTextReplaced, fsWords, faAssignTestIdentity, fvsLineAssignCode,
  fvsLineAssignTestSpecificationLinks,
  faModelForReader, fvsLineImplementationIdentity, fvsLineAssignObservations
}) => {
const {
  faSpecificationIntegrity, fzWriteSpecificationIntegrity, sFile: sIntegrityFile
} = require( "./specification-integrity.js" );
const { fsPlace } = require( "./spec-map-core-helpers.js" );
// @implements s-k7b2mt
// @implements s-2130ed
// @implements s-813df2
// @implements s-72ad21
// @implements s-taoc14
// @implements s-4iu1qg
// @implements s-gkuiyl
// @implements s-i63o6a
// @implements s-pe5j7a
// @implements s-ps7py0
// @implements s-60d2be
// @implements s-68ab71
// @implements s-x3n6kf
// @implements s-k7b2mt
// @implements s-q3c7wx
// @implements s-t8m5qd
// @implements s-v3c8nj
// @tested-by #it-i644u6
// @tested-by #ut-tgg7ob
// @tested-by #ut-0uoxn3
// @tested-by #it-uf2iye
// @tested-by #ut-08ea0i
// @tested-by #ut-9du7l4
// @tested-by #ut-h2z2c8
// @tested-by #ut-pe85si
// @tested-by #ut-v4j2pz
// #im-ef0a0d35
const fzAssign = ( reader, fWrite, bMigrateImplementationIdentities = false ) => {
  const vaSpec = reader.fvaSpec();
  const aRead = reader.faFilesRead();
  const aModel = faModel({
    vaSpec, vaTest: reader.fvaTest(), ...aRead,
    aFiles: reader,
    aParseCache: reader.aParseCache
  });
  fvsPreflightImplementationIdentity(
    aModel, bMigrateImplementationIdentities
  );
  const aRoots = faRoots( aModel, new Set());
  const aFileObs = reader.faObservationFile();
  const asBodyTaken = fasBodyTaken(
    aFileObs === null ? vaSpec : vaSpec.concat( aFileObs ), aModel
  );
  aModel.vaTestParsed.flatMap(( aTest ) => aTest.vaTestIdentity)
    .forEach(( aMarker ) => asBodyTaken.add( aMarker.sId.slice( 2 )));
  const minter = new IdMinter( asBodyTaken );
  const asIdNewForMarker = new Map(
    aModel.vaMarker
      .filter(( aMarker ) => aMarker.bPlaceholder && !aMarker.bMalformed )
      .map(( aMarker ) => [ aMarker, minter.fsId( aMarker.sType )])
  );
  const aIntegrityBefore = faSpecificationIntegrity( reader.sDirRoot, aModel, {
    maAssignedId: asIdNewForMarker,
    bMigrateLegacy: true
  });
  const bIntegrityChangedBefore = aIntegrityBefore.bChanged;
  if( aIntegrityBefore.sProblem !== null
    || aIntegrityBefore.vaViolation?.length > 0 ){
    throw new Error( ( aIntegrityBefore.sProblem
      || aIntegrityBefore.vaViolation.map(( aEntry ) => aEntry.sProblem ).join( "; " )
    ) );
  }
  const vsLine = vaSpec.flatMap(( aSpec ) => {
    const sPath = fsPosix( aSpec.sPath );
    const vaEdit = fvaEditForSpec(
      aModel,
      aModel.vaMarker.filter(( aMarker ) => aMarker.sPath === sPath ),
      aRoots,
      asIdNewForMarker
    );
    const vaReplace = vaEdit.map( faReplaceForEdit ).concat(
      fvaReplaceForInclusions( aRoots.vaInclusion, sPath, asIdNewForMarker )
    );
    const sTextRemapped = fsTextReplaced( aSpec.sText, vaReplace );
    if( sTextRemapped !== aSpec.sText ){
      reader.fWriteText( aSpec.sPath, sTextRemapped );
    }
    return vaEdit
      .filter(( aEdit ) => aEdit.sIdNew !== undefined )
      .map(( aEdit ) => (
        fsPlace( aEdit.aMarker ) + "  " + aEdit.sIdNew + "  "
        + fsWords( aEdit.aMarker.sText ) + "\n"
      ))
      .concat( vaEdit.flatMap(( aEdit ) => aEdit.vsStamp ))
      .concat( vaEdit.flatMap(( aEdit ) => aEdit.vsRetype ));
  });
  if( aIntegrityBefore.aLedger?.version === 1 ){
    fzWriteSpecificationIntegrity( reader.sDirRoot, aIntegrityBefore );
  }
  const aTestAssignment = faAssignTestIdentity( reader, aModel, minter );
  const vsCodeAssign = fvsLineAssignCode(
    reader, aModel, aTestAssignment.maLegacyTarget
  );
  const aFreshModel = faModelForReader( reader, true );
  const vsTestSpecificationLinks = fvsLineAssignTestSpecificationLinks(
    reader, aFreshModel
  );
  const aFinalModel = faModelForReader( reader, true );
  const aIntegrity = faSpecificationIntegrity( reader.sDirRoot, aFinalModel, {
    bMigrateLegacy: true
  });
  if( aIntegrity.sProblem !== null || aIntegrity.vaViolation?.length > 0 ){
    throw new Error( aIntegrity.sProblem
      || aIntegrity.vaViolation.map(( aEntry ) => aEntry.sProblem ).join( "; " ));
  }
  if( aIntegrity.bChanged ){
    fzWriteSpecificationIntegrity( reader.sDirRoot, aIntegrity );
  }
  const vsImplementationIdentity = fvsLineImplementationIdentity(
    reader, aFinalModel, bMigrateImplementationIdentities
  );
  const sOutput = vsLine.concat(
    aTestAssignment.vsOutput,
    vsCodeAssign,
    vsTestSpecificationLinks,
    ...( bIntegrityChangedBefore || aIntegrity.bChanged
      ? [ `${sIntegrityFile}  recorded ${Object.keys( aIntegrity.aNext.statements ).length} statement hashes\n` ]
      : [] ),
    vsImplementationIdentity,
    fvsLineAssignObservations( reader, aModel, minter )
  ).join( "" );
  if( sOutput.length > 0 ){
    fWrite( sOutput );
  }
  return 0;
};


  return fzAssign;
};

module.exports = { faRemapOperation };
