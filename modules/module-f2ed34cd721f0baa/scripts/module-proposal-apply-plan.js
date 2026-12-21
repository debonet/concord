"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faDependenciesByFile } = require( "../../module-df1928771e9f36ba/scripts/modularization-dependencies.js" );
const { faDependenciesForPath } = require( "../../module-4a54c738331d3656/scripts/languages" );

const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const faBlockText = ( aFile, aBlock ) => {
  const vsLine = ( aFile.sText || "" ).split( "\n" );
  return ( aBlock.vnLine || []).map(( nLine ) => vsLine[ nLine ] ?? "").join( "\n" );
};
const fnHeadingLevel = ( aBlock ) => {
  const sMatch = aBlock.sText?.match( /^ {0,3}(#{1,6})(?:\s|$)/ );
  return sMatch ? sMatch[ 1 ].length : 0;
};

// @implements s-f7p165
// @implements s-9b0v9c
// @implements s-dpw59n
// @implements s-r2m8w5
// @implements s-c7q4m2
// @implements s-b9v3k6
// @tested-by #ut-v5q2pd
// @tested-by #ut-c6m3rb
// #im-94d7a2bd
const faApplyPlan = ( sRoot, aModel, aProposal ) => {
  const vaOperation = [], vaManual = [], maTargetPath = new Map();
  const vaFileSplit = Array.isArray( aProposal.file_split_plan )
    ? aProposal.file_split_plan
    : ( aProposal.remediation_tasks || []).filter(( aTask ) => (
      aTask?.kind === "file-split"
    )).map(( aTask ) => ({ source_path: aTask.source_path,
      artifact_groups: aTask.artifact_groups || [] }));
  const aDeps = faDependenciesByFile( aModel );
  const vaPathArtifacts = [
    ...( aModel.vaMarker || []).filter(( aMarker ) => aMarker.sType === "s")
      .map(( aMarker ) => ({ id: aMarker.sId, path: fsPosix( aMarker.sPath ), kind: "spec" })),
    ...( aModel.aLines?.vaImplements || []).filter(( aRef ) => aRef.sReason === null
      && aRef.sImplementationId).map(( aRef ) => ({
      id: "#im-" + aRef.sImplementationId,
      path: fsPosix( aRef.sPathCode || aRef.sPath ), kind: "code"
    })),
    ...( aModel.vaCallTest || []).filter(( aCall ) => aCall.sUnitId)
      .map(( aCall ) => ({
        id: "#" + aCall.sUnitId.replace( /^#/, "" ),
        path: fsPosix( aCall.sPath ), kind: "test"
      }))
  ];
  const maArtifact = new Map( vaPathArtifacts.map(( aEntry ) => [
    aEntry.id, aEntry
  ]));
  vaFileSplit.forEach(( aPlan ) => {
    const sSource = fsPosix( aPlan.source_path );
    const vaEntries = [];
    const bManualDeclared = ( aPlan.artifact_groups || []).some(( aGroup ) => (
      aGroup.application === "manual"
    ));
    ( aPlan.artifact_groups || []).forEach(( aGroup ) => {
      ( aGroup.artifact_ids || []).forEach(( sId ) => {
        const aArtifact = maArtifact.get( sId );
        if( aArtifact ){
          const sTarget = fsPosix( aGroup.target_path );
          maTargetPath.set( sId, sTarget );
          vaEntries.push({ ...aArtifact, id: sId,
            module_id: aGroup.module_id || null, target_path: sTarget });
        }
        else{
          vaManual.push({ source_path: sSource, artifact_id: sId,
            reason: "requested artifact does not exist in the indexed project" });
        }
      });
    });
    if( bManualDeclared ){
      vaManual.push({ source_path: sSource,
        artifact_ids: vaEntries.map(( aEntry ) => aEntry.id),
        reason: "the proposal assigns this source split to fixer work",
        bBlocking: false });
      return;
    }
    if( vaEntries.some(( aEntry ) => aEntry.kind !== "spec" )){
      const vsTarget = Array.from( new Set( vaEntries.map(( aEntry ) => aEntry.target_path )));
      const bOneOwner = new Set( vaEntries.map(( aEntry ) => aEntry.module_id )).size <= 1;
      if( vsTarget.length === 1 && vsTarget[ 0 ] === sSource ){ return; }
      const bHasReferences = aDeps.vaDependency.some(( aEdge ) => (
        aEdge.path === sSource || aEdge.target_path === sSource
      )) || aDeps.vaUnexamined.length > 0
        || ( aModel.vaTestParsed || []).some(( aFile ) => {
          const sTestPath = fsPosix( aFile.sPath );
          const aRead = faDependenciesForPath( aFile.sText || "", sTestPath );
          if(( aRead.vaUnexamined || []).length ){ return true; }
          return ( aRead.vaDependency || []).some(( aEdge ) => {
            const sSpecifier = aEdge.sSpecifier || "";
            if( !sSpecifier.startsWith( "./" ) && !sSpecifier.startsWith( "../" )
              && !sSpecifier.startsWith( "/" )){ return false; }
            const sBase = sSpecifier.split( /[?#]/, 1 )[ 0 ];
            const sResolved = sBase.startsWith( "/" )
              ? path.posix.normalize( sBase.slice( 1 ))
              : path.posix.normalize( path.posix.join(
                path.posix.dirname( sTestPath ), sBase
              ));
            return sResolved === sSource || sResolved + ".js" === sSource
              || sResolved + ".ts" === sSource;
          });
        })
        || fs.existsSync( path.join( sRoot, sSource + ".concord" ));
      const sTarget = vsTarget[ 0 ];
      const bSafeWholeFile = vsTarget.length === 1 && bOneOwner && !bHasReferences
        && path.posix.dirname( sTarget ) === path.posix.dirname( sSource )
        && path.posix.extname( sTarget ) === path.posix.extname( sSource );
      if( bSafeWholeFile && sTarget !== sSource ){
        const sFrom = path.join( sRoot, sSource );
        const sTo = path.join( sRoot, sTarget );
        if( !fs.existsSync( sFrom ) || fs.existsSync( sTo )){
          vaManual.push({ source_path: sSource, reason: !fs.existsSync( sFrom )
            ? "source file is missing" : "target path already exists" });
        } else {
          vaOperation.push({ kind: "rename", source_path: sSource,
            target_path: sTarget, source: sFrom, target: sTo });
        }
      } else if( vsTarget.length !== 1 || !bOneOwner || bHasReferences
        || path.posix.dirname( sTarget || "" ) !== path.posix.dirname( sSource )
      ){
        vaManual.push({ source_path: sSource,
          reason: "code or test extraction has mixed ownership, path references, or a destination that is not a safe sibling path" });
      }
      return;
    }
    if( path.posix.extname( sSource ) !== ".md" ){
      vaManual.push({ source_path: sSource,
        reason: "specification source is not a Markdown file" });
      return;
    }
    const aFile = ( aModel.vaSpecParsed || []).find(( aEntry ) => (
      fsPosix( aEntry.sPath ) === sSource
    ));
    const sDiskPath = path.join( sRoot, sSource );
    if( !aFile || !fs.existsSync( sDiskPath )
      || fs.readFileSync( sDiskPath, "utf8" ) !== aFile.sText
    ){
      vaManual.push({ source_path: sSource,
        reason: "current Markdown source does not match the indexed file" });
      return;
    }
    const maByBlock = new Map();
    vaEntries.forEach(( aEntry ) => {
      const aMarker = ( aFile.vaMarker || []).find(( aItem ) => aItem.sId === aEntry.id );
      if( !aMarker ){
        vaManual.push({ source_path: sSource,
          artifact_id: aEntry.id, reason: "statement marker is absent from its indexed Markdown file" });
        return;
      }
      const va = maByBlock.get( aMarker.nBlock ) || [];
      va.push({ ...aEntry, marker: aMarker });
      maByBlock.set( aMarker.nBlock, va );
    });
    const aBlockTarget = new Map();
    maByBlock.forEach(( vaEntry, nBlock ) => {
      const vsTarget = Array.from( new Set( vaEntry.map(( aEntry ) => aEntry.target_path )));
      const vsOwner = Array.from( new Set( vaEntry.map(( aEntry ) => aEntry.module_id )));
      if( vsTarget.length !== 1 || vsOwner.length !== 1 ){
        vaManual.push({ source_path: sSource,
          statement_ids: vaEntry.map(( aEntry ) => aEntry.id ),
          reason: "one Markdown block contains statements assigned to different destinations or modules" });
        return;
      }
      aBlockTarget.set( nBlock, vsTarget[ 0 ] );
    });
    const maTargetBlocks = new Map();
    aBlockTarget.forEach(( sTarget, nBlock ) => {
      if( sTarget === sSource ){ return; }
      const va = maTargetBlocks.get( sTarget ) || [];
      va.push( nBlock ); maTargetBlocks.set( sTarget, va );
    });
    if( maTargetBlocks.size === 0 ){ return; }
    for( const sTarget of maTargetBlocks.keys()){
      if( path.posix.dirname( sTarget ) !== path.posix.dirname( sSource )
        || path.posix.extname( sTarget ) !== ".md"
      ){
        vaManual.push({ source_path: sSource, target_path: sTarget,
          reason: "automatic specification moves require a new sibling Markdown file" });
      } else if( fs.existsSync( path.join( sRoot, sTarget ))){
        vaManual.push({ source_path: sSource, target_path: sTarget,
          reason: "target file already exists" });
      }
    }
    if( vaManual.some(( aEntry ) => aEntry.source_path === sSource )){ return; }
    const vsLine = aFile.sText.split( "\n" );
    const aBlockById = new Map(( aFile.vaBlock || []).map(( aBlock ) => [
      aBlock.nBlock, aBlock
    ]));
    const maHeadingBefore = new Map();
    const vaHeadingStack = [];
    ( aFile.vaBlock || []).forEach(( aBlock ) => {
      const nLevel = fnHeadingLevel( aBlock );
      if( nLevel ){
        while( vaHeadingStack.length
          && fnHeadingLevel( vaHeadingStack[ vaHeadingStack.length - 1 ]) >= nLevel
        ){
          vaHeadingStack.pop();
        }
        vaHeadingStack.push( aBlock );
      }
      maHeadingBefore.set( aBlock.nBlock,
        vaHeadingStack.filter(( aHeading ) => fnHeadingLevel( aHeading ) > 1 ).slice());
    });
    const anRemove = new Set(), vaTargetOps = [];
    const vaHeader = ( aFile.vaBlock || []).filter(( aBlock ) => (
      fnHeadingLevel( aBlock ) === 1
      || ( aBlock.sKind === "paragraph" && /^Statement ids:/i.test( aBlock.sText || "" ) )
    )).flatMap(( aBlock ) => ( aBlock.vnLine || []).map(( nLine ) => vsLine[ nLine ] ?? ""));
    maTargetBlocks.forEach(( vnBlock, sTarget ) => {
      const vaChunk = [];
      vnBlock.sort(( nA, nB ) => nA - nB ).forEach(( nBlock ) => {
        const aBlock = aBlockById.get( nBlock );
        if( !aBlock ){
          vaManual.push({ source_path: sSource,
            reason: "statement block is absent from the parsed Markdown document" });
          return;
        }
        const vaHeading = ( maHeadingBefore.get( nBlock ) || [])
          .map(( aHeading ) => faBlockText( aFile, aHeading ));
        const aChunkBlock = aBlockById.get( nBlock );
        vaChunk.push([ ...vaHeading, faBlockText( aFile, aChunkBlock ) ]
          .filter(( sText ) => sText !== "").join( "\n\n" ));
        ( aChunkBlock.vnLine || []).forEach(( nLine ) => anRemove.add( nLine ));
      });
      vaTargetOps.push({ kind: "write-spec", source_path: sSource,
        target_path: sTarget, source: sDiskPath,
        target: path.join( sRoot, sTarget ),
        content: [ ...vaHeader, ...vaChunk ].filter(( sText ) => sText !== "")
          .join( "\n\n" ) + "\n" });
    });
    vaOperation.push(...vaTargetOps, {
      kind: "rewrite-spec", source_path: sSource, target_path: sSource,
      source: sDiskPath, target: sDiskPath,
      content: vsLine.filter((_sLine, nLine) => !anRemove.has( nLine )).join( "\n" )
    });
  });
  if( vaManual.some(( aEntry ) => aEntry.bBlocking !== false ) ){
    return { bReady: false, vaOperation: [], vaManual, maTargetPath };
  }
  const vsTarget = vaOperation.filter(( aOp ) => aOp.kind !== "rewrite-spec")
    .map(( aOp ) => aOp.target_path || aOp.target );
  if( new Set( vsTarget ).size !== vsTarget.length ){
    return { bReady: false, vaOperation: [], vaManual: [{
      reason: "multiple mechanical moves target the same destination"
    }], maTargetPath };
  }
  return { bReady: true, vaOperation, vaManual, maTargetPath };
};

module.exports = { faApplyPlan };
