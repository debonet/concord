"use strict";

const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { faRoots } = require( "../../project-index/scripts/specification-roots.js" );
const { fasBodyTaken, IdMinter } = require( "../../artifact-model/scripts/artifact-id-minting.js" );
const {
  fvsPreflightImplementationIdentity,
  fvsLineImplementationIdentity
} = require( "./implementation-identity-remapping.js" );
const { faAssignTestIdentity } = require( "./test-identity-remapping.js" );
const {
  fvaEditForSpec, faReplaceForEdit, fvaReplaceForInclusions,
  fsTextReplaced
} = require( "./specification-remapping.js" );
const { fvsLineAssignCode } = require(
  "./artifact-reference-remapping.js"
);
const { fvsLineAssignTestSpecificationLinks } = require(
  "./specification-link-remapping.js"
);
const { fvsLineAssignObservations } = require(
  "../../observations/scripts/observation-remapping.js"
);
const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { faInputForReader } = require( "../../project-index/scripts/project-source-assembly.js" );
const { faSpecificationIntegrity } = require( "./specification-integrity.js" );
const { faMotiveIntegrity } = require( "./motive-integrity.js" );
const {
  fzWriteSpecificationIntegrity,
  sFile: sIntegrityFile
} = require( "./specification-integrity-writer.js" );
const { fzWriteMotiveIntegrity } = require( "./motive-integrity-writer.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const faModelForReader = ( reader ) => faModel(
  faInputForReader( reader, reader.fvaSpec())
);
// @implements s-k7b2mt
// @implements s-0f981a
// @implements s-2130ed
// @implements s-813df2
// @implements s-72ad21
// @implements s-taoc14
// @implements s-4iu1qg
// @implements s-gkuiyl
// @implements s-pe5j7a
// @implements s-ps7py0
// @implements s-60d2be
// @implements s-68ab71
// @implements s-x3n6kf
// @implements s-k7b2mt
// @implements s-q3c7wx
// @implements s-t8m5qd
// @implements s-v3c8nj
// @implements s-qanmto
// @implements s-q3b9vc
// @implements s-7b4e2c
// @implements s-4c06a8
// @implements s-mx8jeo
// @implements s-59mrx2
// @implements s-l1z6pu
// @implements s-prlvd3
// @implements s-2v19xc
// @implements s-moti04
// @implements s-moti06
// @implements s-motv04
// @implements s-motv06
// @tested-by #it-i644u6
// @tested-by #ut-tgg7ob
// @tested-by #ut-0uoxn3
// @tested-by #ut-08ea0i
// @tested-by #ut-h2z2c8
// @tested-by #ut-3x4ew2
// @tested-by #ut-pe85si
// @tested-by #ut-v4j2pz
// @tested-by #ut-9du7l4
// @tested-by #ut-mrq20x
// @tested-by #ut-1kt1tj
// #im-ef0a0d35
const fzAssign = (
  reader, fWrite, bMigrateImplementationIdentities = false
) => {
  const vaSpec = reader.fvaSpec();
  const aModel = faModel( faInputForReader( reader, vaSpec ));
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
    throw new Error(
      aIntegrityBefore.sProblem
        || aIntegrityBefore.vaViolation.map(( aEntry ) => (
          aEntry.sProblem
        )).join( "; " )
    );
  }
  const aMotiveBefore = faMotiveIntegrity( reader.sDirRoot, aModel );
  if( aMotiveBefore.sProblem !== null
    || aMotiveBefore.vaViolation?.length > 0 ){
    throw new Error( aMotiveBefore.sProblem
      || aMotiveBefore.vaViolation.map(( aEntry ) => aEntry.sProblem ).join( "; " ));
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
      fvaReplaceForInclusions(
        aRoots.vaInclusion, sPath, asIdNewForMarker
      )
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
    throw new Error(
      aIntegrity.sProblem
        || aIntegrity.vaViolation.map(( aEntry ) => (
          aEntry.sProblem
        )).join( "; " )
    );
  }
  if( aIntegrity.bChanged ){
    fzWriteSpecificationIntegrity( reader.sDirRoot, aIntegrity );
  }
  const aMotiveIntegrity = faMotiveIntegrity( reader.sDirRoot, aFinalModel );
  if( aMotiveIntegrity.sProblem !== null
    || aMotiveIntegrity.vaViolation?.length > 0 ){
    throw new Error( aMotiveIntegrity.sProblem
      || aMotiveIntegrity.vaViolation.map(( aEntry ) => aEntry.sProblem ).join( "; " ));
  }
  if( aMotiveIntegrity.bChanged ){
    fzWriteMotiveIntegrity( reader.sDirRoot, aMotiveIntegrity );
  }
  const vsImplementationIdentity = fvsLineImplementationIdentity(
    reader, aFinalModel, bMigrateImplementationIdentities
  );
  const sOutput = vsLine.concat(
    aTestAssignment.vsOutput,
    vsCodeAssign,
    vsTestSpecificationLinks,
    ...( bIntegrityChangedBefore || aIntegrity.bChanged
      ? [ `${sIntegrityFile}  recorded `
        + `${Object.keys( aIntegrity.aNext.statements ).length} `
        + "statement hashes\n" ]
      : [] ),
    vsImplementationIdentity,
    fvsLineAssignObservations(
      reader, aModel, minter, fbLegacySpecificationLinkHashes, {
        fvsKindForLines,
        fvaBlockForKind,
        fvtSpanForText,
        fbInSpan,
        fvnLineStart,
        fnLineAt,
        fsWords,
        fsTypeLine
      }
    )
  ).join( "" );
  if( sOutput.length > 0 ){
    fWrite( sOutput );
  }
  return 0;
};

const faRemapOperation = () => ({ fzAssign });

module.exports = { faRemapOperation };
