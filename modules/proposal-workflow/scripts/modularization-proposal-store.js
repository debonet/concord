"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faProposalValidation } = require( "./modularization-proposal-validation.js" );
const { fss } = require( "../../concord-core/scripts/modularization-common.js" );

const fsPosix = ( sPath ) => typeof sPath === "string"
  ? sPath.replace( /\\/g, "/" ) : "";
const sProposalDir = ".concord/modularization-proposals";
const sModuleMapPath = ".concord/module-map.json";
const fsProposalPath = ( sRoot, sId ) => path.join(
  sRoot, sProposalDir, sId + ".json"
);
const fzAtomicJson = ( sPath, aValue ) => {
  const sText = JSON.stringify( aValue, null, 2 ) + "\n";
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sTemp = sPath + ".tmp-" + process.pid;
  try {
    fs.writeFileSync( sTemp, sText, "utf8" );
    fs.renameSync( sTemp, sPath );
  }
  catch( e ){
    try { fs.unlinkSync( sTemp ); } catch {}
    throw e;
  }
};

// @implements s-9bc47b
// @implements s-743ad6
// @implements s-n8q4w3
// @implements s-w4p9k2
// @tested-by #ut-pst8k2
// #im-edad068f
const fzStoreProposal = ( sRoot, aValidation ) => {
  if( !aValidation?.bValid || !aValidation.aRecommendation ){
    throw new Error( "cannot store a proposal with invalid shape, fingerprint, or artifact references" );
  }
  const aStored = {
    schema_version: 2,
    recommendation_id: aValidation.aRecommendation.id,
    project_fingerprint: aValidation.aRecommendation.project_fingerprint,
    proposal: aValidation.aRecommendation.proposal,
    completeness: aValidation.aRecommendation.proposal_completeness,
    validation_issues: aValidation.vaIssue,
    submitted_at: new Date().toISOString()
  };
  const sPath = fsProposalPath( sRoot, aStored.recommendation_id );
  if( fs.existsSync( sPath )){
    const aPrevious = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( JSON.stringify( aPrevious.proposal ) !== JSON.stringify( aStored.proposal )){
      throw new Error( "proposal id collision at " + sPath );
    }
    return sPath;
  }
  fzAtomicJson( sPath, aStored );
  return sPath;
};

// @implements s-3kzmb4
// @implements s-54432f
// @implements s-743ad6
// @implements s-d2m6v8
// @implements s-2bw62c
// @implements s-d3w9cx
// @tested-by #ut-rd8p1x
// @tested-by #ut-9z4h8m
// @tested-by #ut-prdir1
// #im-9d5b04a6
const faReadProposals = ( sRoot, aModel, aOptions = {}) => {
  const sDir = path.join( sRoot, sProposalDir );
  if( !fs.existsSync( sDir )){ return { vaCurrent: [], vaStale: [], sProblem: null }; }
  let vsName;
  try { vsName = fs.readdirSync( sDir ).filter(( sName ) => sName.endsWith( ".json" )).sort(); }
  catch( e ){
    return { vaCurrent: [], vaStale: [], sProblem: sDir + ": " + e.message };
  }
  const vaCurrent = [], vaStale = [];
  for( const sName of vsName ){
    const sPath = path.join( sDir, sName );
    try {
      const aStored = JSON.parse( fs.readFileSync( sPath, "utf8" ));
      const aValidation = faProposalValidation( aModel, aStored.proposal,
        { ...aOptions, sRoot });
      if( aValidation.bValid
        && aValidation.aRecommendation.id === aStored.recommendation_id
      ){
        vaCurrent.push(aValidation.aRecommendation);
      } else {
        vaStale.push({
          recommendation_id: aStored.recommendation_id,
          path: sPath,
          issues: aValidation.vaIssue
        });
      }
    }
    catch( e ){
      return { vaCurrent, vaStale,
        sProblem: sPath + ": invalid or unreadable proposal (" + e.message + ")" };
    }
  }
  return { vaCurrent, vaStale, sProblem: null };
};

// @implements s-5rr0e7
// @implements s-xc16s7
// @implements s-5rr0e7
// @implements s-xc16s7
// @implements s-fxy4ba
// @implements s-gy3324
// @implements s-rsopgh
// @implements s-c5b8qd
// @implements s-y3c7mn
// @implements s-w4p9k2
// @implements s-509e43
// @tested-by #ut-fxy4ba
// @tested-by #ut-w4p9k2
// @tested-by #ut-mpr004
// @tested-by #ut-rtr001
// @tested-by #ut-mpr005
// #im-74b045de
const fzWriteModuleMap = ( sRoot, aProposal, aContext, aPrevious = null,
  aPending = {}) => {
  const vsCurrent = new Set(( aProposal.modules || []).map(( aModule ) => aModule.id ));
  const vaRetired = [
    ...( aPrevious?.retired_modules || []),
    ...( aPrevious?.modules || []).filter(( aModule ) => !vsCurrent.has( aModule.id ))
      .map(( aModule ) => ({
        id: aModule.id, name: aModule.name,
        retired_at: new Date().toISOString()
      }))
  ];
  const vaModule = ( aProposal.modules || []).map(( aModule ) => {
    const sDirectory = aModule.directory;
    if( !sDirectory ){ throw new Error( "module " + aModule.id + " has no safe directory root" ); }
    return { ...aModule, directory: sDirectory };
  });
  const aMap = {
    schema_version: 2,
    modules: vaModule.map(( aModule ) => ({
      id: aModule.id, name: aModule.name, purpose: aModule.purpose,
      directory: fsPosix( aModule.directory ),
      ...( aModule.parent_module_id
        ? { parent_module_id: aModule.parent_module_id } : {}),
      source_files: fss( Array.isArray( aModule.source_files )
        ? aModule.source_files : [] ),
      dependencies: aModule.dependencies || []
    })),
    reviewed_external_dependencies: aProposal.reviewed_external_dependencies || [],
    pending_remediation: aPending.vaTask || aProposal.remediation_tasks || [],
    accepted_proposal_id: aPending.sRecommendationId || null,
    retired_modules: Array.from( new Map( vaRetired.map(( aModule ) => [
      aModule.id, aModule
    ])).values()).sort(( aA, aB ) => aA.id.localeCompare( aB.id ))
  };
  fzAtomicJson( path.join( sRoot, sModuleMapPath ), aMap );
  return aMap;
};

// @implements s-xc16s7
// @implements s-x7c3m5
// @tested-by #ut-k7d3vp
// #im-894f3ac8
const faReadModuleMap = ( sRoot, aModel, aOptions = {}) => {
  const sPath = path.join( sRoot, sModuleMapPath );
  if( !fs.existsSync( sPath )){ return { aMap: null, sProblem: null, bStale: false }; }
  try {
    const aMap = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( aMap.schema_version !== 2 || !Array.isArray( aMap.modules )
      || !Array.isArray( aMap.retired_modules )
      || aMap.reviewed_external_dependencies !== undefined
        && !Array.isArray( aMap.reviewed_external_dependencies )
    ){
      return { aMap: null, sProblem: sPath + ": invalid module-map schema", bStale: false };
    }
    const vsId = new Set();
    const vsDirectory = new Set();
    for( const aModule of aMap.modules ){
      const sDirectory = fsPosix( aModule?.directory || "" );
      if( !aModule || typeof aModule.id !== "string"
        || typeof aModule.name !== "string" || !aModule.name.trim()
        || typeof aModule.purpose !== "string"
        || !Array.isArray( aModule.dependencies )
        || aModule.parent_module_id !== undefined
          && ( typeof aModule.parent_module_id !== "string"
            || !/^module-[a-f0-9]{16}$/u.test( aModule.parent_module_id )
            || aModule.parent_module_id === aModule.id )
        || aModule.source_files !== undefined
          && (!Array.isArray( aModule.source_files )
            || aModule.source_files.some(( sSource ) => typeof sSource !== "string"))
        || !sDirectory || path.posix.isAbsolute( sDirectory )
        || sDirectory === "." || sDirectory === ".."
        || sDirectory.startsWith( "../" ) || sDirectory.split( "/" ).includes( ".." )
        || vsId.has( aModule.id ) || vsDirectory.has( sDirectory )
      ){
        return { aMap: null,
          sProblem: sPath + ": invalid or duplicate module directory entry",
          bStale: false };
      }
      vsId.add( aModule.id );
      vsDirectory.add( sDirectory );
    }
    const maModule = new Map( aMap.modules.map(( aModule ) => [ aModule.id, aModule ]));
    for( const aModule of aMap.modules ){
      if( !aModule.parent_module_id ){ continue; }
      const aParent = maModule.get( aModule.parent_module_id );
      const sPrefix = aParent ? fsPosix( aParent.directory ).replace( /\/$/u, "" ) + "/modules/" : "";
      const sRemainder = aParent && fsPosix( aModule.directory ).startsWith( sPrefix )
        ? fsPosix( aModule.directory ).slice( sPrefix.length ) : "";
      if( !aParent || !sRemainder || sRemainder.includes( "/" )){
        return { aMap: null,
          sProblem: sPath + ": nested module has a missing parent or invalid private root",
          bStale: false };
      }
    }
    return { aMap, sProblem: null, bStale: false };
  }
  catch( e ){
    return { aMap: null, sProblem: sPath + ": invalid or unreadable JSON (" + e.message + ")",
      bStale: false };
  }
};

module.exports = {
  sProposalDir, sModuleMapPath, fzStoreProposal, faReadProposals,
  fzWriteModuleMap, faReadModuleMap
};

