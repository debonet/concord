"use strict";

// @implements s-u8z26j
// @implements s-4v1kam
// @implements s-g3z6d7
// @implements s-d149sj
// @implements s-mifvnh
// @implements s-723225
// @implements s-89eb82
// @tested-by #ut-5c0hzv
// @tested-by #ut-2nect1
// @tested-by #ut-1j5sfj
// #im-89d6fb3f
const fzMark = ({
  aOptions, vaRecommendation, aState, aContext, vsIntentDir,
  sDirRoot, fWrite, fWriteErr, fWriteReport, aServices
}) => {
  if( aOptions.sMode !== "mark" ){ return null; }
  const aCandidate = vaRecommendation.find(( aRec ) => aRec.id === aOptions.sId );
  if( aCandidate === undefined || !aState.vaOpen.some(( aRec ) => aRec.id === aOptions.sId )){
    fWriteErr( `propose-modules: no open current proposal ${aOptions.sId}\n` );
    return 2;
  }
  const aIntent = aServices.faMotiveStatus(
    aContext.aModel, aOptions.sIntentId, vsIntentDir
  );
  if( aIntent.sProblem !== null || !aIntent.bCurrent ){
    fWriteErr( `propose-modules: ${aIntent.sProblem || "intent motive has been superseded"}\n` );
    return 2;
  }
  const aRecord = {
    version: 2,
    id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: aOptions.sDisposition,
    note: aOptions.sNote,
    reviewed_at: new Date().toISOString(),
    intent_id: aOptions.sIntentId,
    scope: aCandidate.scope || aServices.faScope( aCandidate )
  };
  if( aRecord.disposition === "defer-and-ask-later" ){
    const sHead = aServices.fsHead( sDirRoot );
    if( !sHead ){
      fWriteErr( "propose-modules: cannot defer because Git HEAD could not be determined\n" );
      return 2;
    }
    aRecord.head = sHead;
  }
  try { aServices.fzWriteDecision( sDirRoot, aRecord ); }
  catch( e ){
    fWriteErr( `propose-modules: could not record disposition: ${e.message}\n` );
    return 2;
  }
  if( typeof fWriteReport === "function" ){
    try{ fWriteReport( aState.vaOpen.filter(( aRec ) => aRec.id !== aRecord.id )); }
    catch( e ){
      fWriteErr( "propose-modules: could not refresh proposal view: " + e.message + "\n" );
      return 2;
    }
  }
  fWrite( JSON.stringify({
    recorded: true,
    recommendation_id: aRecord.id,
    disposition: aRecord.disposition,
    intent_id: aRecord.intent_id,
    remaining_count: aState.vaOpen.length - 1
  }) + "\n" );
  return 0;
};

module.exports = { fzMark };
