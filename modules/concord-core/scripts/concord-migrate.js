"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSplitParts } = require( "./artifact-split-parts.js" );
const { faSpecificationIntegrity } = require( "./specification-integrity.js" );
const { fzWriteSpecificationIntegrity } = require( "./specification-integrity-writer.js" );
const { faStripMotiveHashes } = require( "./motive-hash-migration.js" );
const { faModuleDirectoryMigrationPlan, fzApplyModuleDirectoryMigration,
  sJournalPath } = require( "./module-directory-migration.js" );

const { fzSplitParts } = faSplitParts();

const reAdoption = /^Read @.+\/AGENTS\.md before any other work; this project uses Concord\.$/;
const reLegacyAdoption = /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/;
const sLegacyOptOut = "This project does not use ConcordSTC.";
const sOptOut = "This project does not use Concord.";
const sUsage = "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply]]\n";

// @implements s-mig028
// @implements s-mig029
// @implements s-mig030
// @implements s-mig031
// @implements s-mig022
// @tested-by #ut-mvcli1
// @tested-by #ut-mvh002
// @tested-by #ut-86h2xv
// @tested-by #ut-86h2yv
// @tested-by #ut-86h2yw
// @tested-by #ut-86h2yx
// #im-6913fb59
const fzStripMotiveHashes = ( sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  try{
    const aContextBefore = ( aDeps.faContextModel || faContextModel )( sDirRoot );
    if( aContextBefore.sProblem !== null ){
      throw new Error( aContextBefore.sProblem );
    }
    const faSpecIntegrity = aDeps.faSpecificationIntegrity || faSpecificationIntegrity;
    const aIntegrityBefore = faSpecIntegrity( sDirRoot, aContextBefore.aModel );
    if( aIntegrityBefore.sProblem !== null || aIntegrityBefore.vaViolation.length > 0 ){
      throw new Error( aIntegrityBefore.sProblem
        || aIntegrityBefore.vaViolation.map(( a ) => a.sProblem ).join( "; " ));
    }
    if( aIntegrityBefore.aLedger === null ){
      ( aDeps.fzWriteSpecificationIntegrity || fzWriteSpecificationIntegrity )(
        sDirRoot, aIntegrityBefore
      );
    }
    const maProtectedTextSpan = new Map();
    aContextBefore.aModel.vaMarker
      .filter(( aMarker ) => aMarker.sType === "m" && aMarker.sPath
        && aMarker.sTextRaw !== undefined )
      .forEach(( aMarker ) => {
        const sPath = aMarker.sPath.split( path.sep ).join( "/" );
        const vaSpan = maProtectedTextSpan.get( sPath ) || [];
        const nStart = aMarker.nOffset + aMarker.sToken.length;
        vaSpan.push({ nStart, nEnd: nStart + aMarker.sTextRaw.length });
        maProtectedTextSpan.set( sPath, vaSpan );
      });
    const aResult = ( aDeps.faStripMotiveHashes || faStripMotiveHashes )(
      sDirRoot, { maProtectedTextSpan }
    );
    if( aResult.cFiles > 0 ){
      const aContextAfter = ( aDeps.faContextModel || faContextModel )( sDirRoot );
      if( aContextAfter.sProblem !== null ){
        throw new Error( aContextAfter.sProblem );
      }
      const aAfter = faSpecIntegrity( sDirRoot, aContextAfter.aModel );
      const aNext = JSON.parse( JSON.stringify(
        aIntegrityBefore.aNext || aIntegrityBefore.aLedger
      ));
      aContextAfter.aModel.vaMarker
        .filter(( aMarker ) => aMarker.sType === "s" && aMarker.sId !== null )
        .forEach(( aMarker ) => {
          const aSaved = aNext.statements[ aMarker.sId ];
          if( aSaved?.status === "active" ){
            aSaved.hash = aAfter.fsHash( aMarker, aContextAfter.aModel.aRootRefs );
            aSaved.algorithmVersion = 2;
          }
        });
      ( aDeps.fzWriteSpecificationIntegrity || fzWriteSpecificationIntegrity )(
        sDirRoot, { aNext }
      );
      const aCheck = faSpecIntegrity( sDirRoot, aContextAfter.aModel );
      if( aCheck.sProblem !== null || aCheck.vaViolation.length > 0 ){
        throw new Error( aCheck.sProblem
          || aCheck.vaViolation.map(( a ) => a.sProblem ).join( "; " ));
      }
    }
    fWrite( `stripped motive hashes from ${aResult.cReferences} references in ${aResult.cFiles} files\n` );
    return 0;
  }
  catch( xError ){
    ( fWriteErr || fWrite )( "concord migrate: " + xError.message + "\n" );
    return 1;
  }
};

const fzAdoptionMarker = ( sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const fExists = aDeps.existsSync || fs.existsSync;
  const fRead = aDeps.readFileSync || fs.readFileSync;
  const fWriteFile = aDeps.writeFileSync || fs.writeFileSync;
  const sPackageRoot = aDeps.sPackageRoot || path.resolve( __dirname, "../../.." );
  const sAgents = path.join( sDirRoot, "AGENTS.md" );
  if( !fExists( sAgents )){
    fWrite( "concord migrate: root AGENTS.md not found; nothing changed\n" );
    return 0;
  }
  const sOriginal = fRead( sAgents, "utf8" );
  const asLines = sOriginal.match( /[^\r\n]*(?:\r\n|\n|\r|$)/g )
    .filter(( sLine ) => sLine.length > 0 )
    .map(( sLine ) => {
      const aEnding = sLine.match( /(\r\n|\n|\r)$/ );
      return {
        body: aEnding ? sLine.slice( 0, -aEnding[ 0 ].length ) : sLine,
        ending: aEnding ? aEnding[ 0 ] : ""
      };
    });
  const asMarkers = [];
  asLines.forEach(( aLine, n ) => {
    if( reAdoption.test( aLine.body )){ asMarkers.push({ n, kind: "adoption" });}
    else if( aLine.body === sOptOut ){ asMarkers.push({ n, kind: "opt-out" });}
    else if( reLegacyAdoption.test( aLine.body )){
      asMarkers.push({ n, kind: "legacy-adoption" });
    }
    else if( aLine.body === sLegacyOptOut ){
      asMarkers.push({ n, kind: "legacy-opt-out" });
    }
  });
  if( asMarkers.length > 1 ){
    fWriteErr(
      "concord migrate: conflicting or duplicate Concord markers in root AGENTS.md; "
      + "no changes made\n"
    );
    return 1;
  }
  if( asMarkers.length === 0 ){
    fWrite( "concord migrate: no legacy Concord marker found; nothing changed\n" );
    return 0;
  }
  const aMarker = asMarkers[ 0 ];
  if( aMarker.kind !== "legacy-adoption" && aMarker.kind !== "legacy-opt-out" ){
    fWrite( "concord migrate: Concord marker already uses the current name\n" );
    return 0;
  }
  const sReplacement = aMarker.kind === "legacy-adoption"
    ? `Read @${path.join( sPackageRoot, "AGENTS.md" )} before any other work; this project uses Concord.`
    : sOptOut;
  asLines[ aMarker.n ].body = sReplacement;
  fWriteFile( sAgents, asLines.map(( aLine ) => aLine.body + aLine.ending ).join( "" ), "utf8" );
  fWrite(
    `concord migrate: updated the ${aMarker.kind === "legacy-adoption" ? "adoption" : "opt-out"} marker in root AGENTS.md\n`
  );
  return 0;
};

// @implements s-otio7w
// @implements s-t6k1p8
// @implements s-wcdjwh
// @implements s-idlwf3
// @implements s-mv1cre
// @implements s-h8q2vp
// @implements s-1k8w4c
// @implements s-huhbqr
// @implements s-hbiaw7
// @implements s-23cgf3
// #im-71d9c263
// @tested-by #ut-6irp21
// @tested-by #ut-36yrb0
// @tested-by #ut-hmdmk5
// @tested-by #ut-iscma6
// @tested-by #ut-c9go7a
// @tested-by #ut-c65eze
// @tested-by #ut-3aznvc
// @tested-by #ut-3ky8xl
// @tested-by #ut-8kn5k0
// @tested-by #ut-p97g7t
// @tested-by #ut-3i8dh4
// @tested-by #ut-86h2xu
// @tested-by #ut-mdmig8
// @tested-by #it-mdmg09
// @tested-by #it-mdmg10
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const fError = fWriteErr || fWrite;
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--strip-motive-hashes" ){
    return fzStripMotiveHashes( sDirRoot, fWrite, fWriteErr || fWrite, aDeps );
  }
  if( vsArg[ 0 ] === "--module-directories" ){
    if( vsArg.length === 2 && vsArg[ 1 ] !== "--apply" ){
      fError( sUsage ); return 2;
    }
    if( vsArg.length > 2 ){ fError( sUsage ); return 2; }
    if( vsArg[ 1 ] === "--apply" ){
      return fzApplyModuleDirectoryMigration( sDirRoot, fWrite, fWriteErr || fWrite, aDeps );
    }
    const aPlan = faModuleDirectoryMigrationPlan( sDirRoot, aDeps );
    if( aPlan.vaIssue.length ){
      fError( JSON.stringify( aPlan.vaIssue, null, 2 ) + "\n" ); return 2;
    }
    if( aPlan.bNoop ){
      fWrite( "concord migrate module-directories: no hash-named module roots need migration\n" ); return 0;
    }
    fWrite( JSON.stringify({
      moves: aPlan.vaMove,
      path_files_to_update: aPlan.vaRewrite.map(( a ) => a.path ),
      immutable_path_aliases: aPlan.vaCompatibilityAlias,
      apply: "concord migrate module-directories --apply"
    }, null, 2 ) + "\n" );
    return 0;
  }
  if( vsArg.length === 0 ){ return fzAdoptionMarker( sDirRoot, fWrite, fError, aDeps );}
  if( vsArg.length !== 1 || vsArg[ 0 ] !== "--split-parts" ){
    fError( sUsage );
    return 2;
  }
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem !== null ){
    fError( "concord migrate: " + aContext.sProblem + "\n" );
    return 2;
  }
  return fzSplitParts( aContext.reader, fWrite, fError );
};

module.exports = { fzMain, fzAdoptionMarker, fzStripMotiveHashes };
