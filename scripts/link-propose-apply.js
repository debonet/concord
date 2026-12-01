"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fvaCodeReferenceResolved } = require( "./spec-map.js" );
const { fsPosix } = require( "./spec-coverage-collect.js" );

const reConfirm = new RegExp(
  "^([yn?]) +([a-z]-[a-z0-9]{6})@([0-9a-f]{7}) +(\\S+)(?:\\s.*)?$"
);
const reFileCss = /\.css$/;
const reFileHtml = /\.html?$/;
const reCharset = /^﻿?@charset/;
const sReasonStale = "stale hash";
const sKindImpl = "implements";
const sKindTest = "tested-by";

// @implements s-q2lggv@b84d55b
// @implements s-ieckkc@85e1247
// @implements s-kx8ajy@9826e66
// @tested-by #t-wduoqq
// @tested-by #t-sgl0xj
const faConfirmParsed = ( sText ) => {
  const aConfirm = { vaLine: [], vaBad: []};
  sText.split( "\n" ).forEach(( sLineRaw, n ) => {
    const sLine = sLineRaw.replace( /\r$/, "" );
    if( sLine.trim() === "" || sLine.startsWith( "#" )){ return;}
    const vsGroup = sLine.match( reConfirm );
    if( vsGroup === null ){
      aConfirm.vaBad.push({ nLine: n + 1, sLine });
      return;
    }
    aConfirm.vaLine.push({
      nLine: n + 1,
      sVerdict: vsGroup[ 1 ],
      sId: vsGroup[ 2 ],
      sHash: vsGroup[ 3 ],
      sPath: vsGroup[ 4 ]
    });
  });
  return aConfirm;
};

const fsDirective = ( sPath, sKind, sTarget ) => {
  const sBody = "@" + sKind + " " + sTarget;
  if( /\.(?:sh|bash)$/.test( sPath )){ return "# " + sBody;}
  if( reFileCss.test( sPath )){ return "/* " + sBody + " */";}
  if( reFileHtml.test( sPath )){ return "<!-- " + sBody + " -->";}
  return "// " + sBody;
};

// @implements s-97oh4r@a333fff
// @tested-by #t-uuiowa
const fbHeaderPlace = ( sPath, sText ) => (
  !( reFileCss.test( sPath ) && reCharset.test( sText ))
);

// @implements s-68w9rn@eaeba77
// @implements s-mfht72@b541140
// @tested-by #t-oupsqc
// @tested-by #t-uuiowa
const fnInsertAt = ( vsLine, vaRef ) => {
  const vaHeader = vaRef.filter(( aRef ) => aRef.bFileWide );
  if( vaHeader.length > 0 ){
    return Math.max( ...vaHeader.map(( aRef ) => aRef.nLine ));
  }
  return vsLine[ 0 ].startsWith( "#!" ) ? 1 : 0;
};

// @implements s-5eou7w@05eaa15
// @implements s-txnavs@85a2c4c
// @implements s-oncg4p@5c9d766
// @implements s-98n0jr@6c9998c
// @implements s-68w9rn@eaeba77
// @implements s-mfht72@b541140
// @implements s-8qoeyd@9f39652
// @implements s-lqs3hw@4ca074c
// @tested-by #t-c6ncdb
// @tested-by #t-67yo0k
// @tested-by #t-02tmo6
// @tested-by #t-1ra4rx
// @tested-by #t-uuiowa
const faEdited = ( aPlan ) => {
  const bCrlf = aPlan.sText.includes( "\r\n" );
  const vsLine = aPlan.sText.split( "\n" );
  const vaChange = [];
  const vaRestampChange = [];
  aPlan.vaRestamp.forEach(( aRestamp ) => {
    const sOld = aRestamp.sId + "@" + aRestamp.sHashOld;
    vsLine[ aRestamp.nLine - 1 ] = vsLine[ aRestamp.nLine - 1 ].replace(
      sOld, aRestamp.sId + "@" + aRestamp.sHashNew
    );
    vaRestampChange.push({
      nLineOriginal: aRestamp.nLine,
      sKind: sKindImpl,
      sOut: "~ @implements " + sOld + " -> " + aRestamp.sHashNew
    });
  });
  const vaAdd = aPlan.vsTargetImpl.map(( sTarget ) => ({
    sKind: sKindImpl, sTarget, nInsert: fnInsertAt( vsLine, aPlan.vaRef )
  })).concat( aPlan.vaTestAdd || []);
  const amAdd = new Map();
  vaAdd.forEach(( aAdd ) => {
    if( !amAdd.has( aAdd.nInsert )){ amAdd.set( aAdd.nInsert, []);}
    amAdd.get( aAdd.nInsert ).push( aAdd );
  });
  const vaInsert = Array.from( amAdd, ([ nInsert, va ]) => ({ nInsert, va }))
    .sort(( aA, aB ) => aB.nInsert - aA.nInsert);
  vaInsert.forEach(( aInsert ) => vsLine.splice(
    aInsert.nInsert, 0, ...aInsert.va.map(( aAdd ) => (
      fsDirective( aPlan.sPath, aAdd.sKind, aAdd.sTarget )
        + ( bCrlf ? "\r" : "" )
    ))
  ));
  const fnLineAfterInsertions = ( nLine ) => nLine + vaInsert
    .filter(( aInsert ) => aInsert.nInsert <= nLine - 1 )
    .reduce(( c, aInsert ) => c + aInsert.va.length, 0);
  vaRestampChange.forEach(( aChange ) => vaChange.push({
    ...aChange, nLine: fnLineAfterInsertions( aChange.nLineOriginal )
  }));
  vaInsert.slice().reverse().forEach(( aInsert ) => aInsert.va.forEach((
    aAdd, n
  ) => vaChange.push({
    nLine: aInsert.nInsert + n + 1 + vaInsert
      .filter(( aOther ) => aOther.nInsert < aInsert.nInsert )
      .reduce(( c, aOther ) => c + aOther.va.length, 0),
    sKind: aAdd.sKind,
    sTarget: aAdd.sTarget,
    sOut: "+ @" + aAdd.sKind + " " + aAdd.sTarget
  })));
  const vaSkip = ( aPlan.vaTestSkip || []).map(( aSkip ) => ({
    ...aSkip,
    nLine: aSkip.nInsert + 1 + vaInsert
      .filter(( aInsert ) => aInsert.nInsert <= aSkip.nInsert )
      .reduce(( c, aInsert ) => c + aInsert.va.length, 0)
  }));
  return { sText: vsLine.join( "\n" ), vaChange, vaSkip };
};

// @implements s-0dezvq@81ba7b7
// @implements s-wx8o4v@de91e1a
// @tested-by #t-02tmo6
const fbEditResolves = ( aModel, sPath, aEdited ) => {
  const vaRef = fvaCodeReferenceResolved({
    ...aModel, vaCode: [{ sPath, sText: aEdited.sText }]
  });
  return aEdited.vaChange.every(( aChange ) => vaRef.some(( aRef ) => (
    aRef.nLine === aChange.nLine
    && aRef.sKind === aChange.sKind
    && ( aChange.sTarget === undefined
      || ( aChange.sKind === sKindImpl
        ? aRef.sId + "@" + aRef.sStamp === aChange.sTarget
        : aRef.sTarget === aChange.sTarget ))
    && aRef.sReason === null
  )));
};

// @implements s-rzukyl@34d0689
// @tested-by #t-porchg
const fvaScopeGroups = ( vaRef ) => {
  const amGroup = new Map();
  vaRef.filter(( aRef ) => aRef.sKind === sKindImpl && aRef.sReason === null)
    .forEach(( aImpl ) => {
      const sKey = aImpl.nSourceStartLine + ":" + aImpl.nSourceEndLine;
      if( !amGroup.has( sKey )){
        const vaGroup = vaRef.filter(( aRef ) => (
          aRef.nSourceStartLine === aImpl.nSourceStartLine
          && aRef.nSourceEndLine === aImpl.nSourceEndLine
        ));
        amGroup.set( sKey, {
          nStart: aImpl.nSourceStartLine,
          nEnd: aImpl.nSourceEndLine,
          nInsert: Math.max( ...vaGroup.map(( aRef ) => aRef.nLine )),
          vaRef: vaGroup
        });
      }
    });
  return Array.from( amGroup.values());
};

// @implements s-6bjsoh@53a6081
// @tested-by #t-hbm18v
const fbUnitExactlyCoversGroup = (
  aMeasurement, sPath, aGroup, asLineUnit
) => {
  const asMeasured = new Set();
  const asUnit = asLineUnit;
  aMeasurement.vaRegion.filter(( aRegion ) => aRegion.sPath === sPath)
    .forEach(( aRegion ) => {
      for( let nLine = Math.max( aGroup.nStart, aRegion.nFirst );
        nLine < Math.min( aGroup.nEnd, aRegion.nLast + 1 ); nLine++
      ){
        asMeasured.add( nLine );
      }
    });
  return asMeasured.size > 0
    && Array.from( asMeasured ).every(( nLine ) => asUnit.has( nLine ));
};

// @implements s-pzjwup@6654181
// @implements s-tq6by8@5f0be54
// @tested-by #t-ysshej
// @tested-by #t-1ra4rx
const fsReasonForLine = ( aModel, asPathImpl, aLine ) => {
  const vaMarker = aModel.avaMarkerForId.get( aLine.sId ) || [];
  if( vaMarker.length === 0 ){ return "no such statement";}
  if( vaMarker.length > 1 ){
    return "marked at " + vaMarker.length + " places";
  }
  if( vaMarker[ 0 ].sType !== "s" ){ return "not a statement";}
  if( vaMarker[ 0 ].sHash !== aLine.sHash ){ return "stale proposal";}
  return asPathImpl.has( aLine.sPath ) ? null : "no implementation file";
};

// @implements s-5eou7w@05eaa15
// @tested-by #t-67yo0k
class LinkWriter {
  constructor({ sDirRoot, aModel, asTextForPath, asPathImpl, evidence }){
    this.sDirRoot = sDirRoot;
    this.aModel = aModel;
    this.asTextForPath = asTextForPath;
    this.asPathImpl = asPathImpl;
    this.evidence = evidence;
    this.vsOut = [];
    this.acCount = {
      added: 0, restamped: 0, tested: 0, skipped: 0, refused: 0
    };
  }

  fsPathRel( sPath ){
    return fsPosix( path.relative(
      this.sDirRoot, path.resolve( this.sDirRoot, sPath )
    ));
  }

  fvaRefForPath( sPath ){
    return this.aModel.aLines.vaCodeRef.filter(( aRef ) => (
      fsPosix( aRef.sPath ) === sPath && aRef.sReason !== "misplaced"
    ));
  }

  fasIdResolving( sPath ){
    return new Set( this.fvaRefForPath( sPath )
      .filter(( aRef ) => aRef.sKind === sKindImpl && aRef.sReason === null )
      .map(( aRef ) => aRef.sId ));
  }

// @implements s-i3n7xx@d0584be
  // @implements s-6ch142@e8eeb9b
  // @implements s-aok5ze@067d755
  // @tested-by #t-oupsqc
  fvaTestMissing( sPath, asIdNew ){
    const aTestExecution = this.evidence.aTestExecution;
    const aMeasurement = aTestExecution.aMeasurement;
    if( aMeasurement === null ){ return { vaAdd: [], vaSkip: []};}
    const vaRef = this.fvaRefForPath( sPath );
    const vaGroup = fvaScopeGroups( vaRef );
    const asExistingId = this.fasIdResolving( sPath );
    const asNewId = new Set( Array.from( asIdNew )
      .filter(( sId ) => !asExistingId.has( sId )));
    const sText = this.asTextForPath.get( sPath ) || "";
    if( asNewId.size > 0 ){
      vaGroup.push({
        nStart: 1,
        nEnd: sText.split( "\n" ).length,
        nInsert: fnInsertAt( sText.split( "\n" ), vaRef ),
        vaRef: [],
        asId: asNewId
      });
    }
    const vaAdd = [];
    const vaSkip = [];
    aTestExecution.aasLineForId.forEach(( aasPath, sUnitId ) => {
      const asLine = aasPath.get( sPath );
      const asProof = aTestExecution.aasProofForId.get( sUnitId )
        || new Set();
      if( asLine === undefined || asLine.size === 0 ){ return;}
      vaGroup.forEach(( aGroup ) => {
        const asImpl = aGroup.asId || new Set( aGroup.vaRef
          .filter(( aRef ) => aRef.sKind === sKindImpl
            && aRef.sReason === null)
          .map(( aRef ) => aRef.sId ));
        if( !Array.from( asImpl ).some(( sId ) => asProof.has( sId ))){
          return;
        }
        const asInScope = new Set( Array.from( asLine ).filter(( nLine ) => (
          aGroup.nStart <= nLine && nLine < aGroup.nEnd
        )));
        if( asInScope.size === 0 ){ return;}
        const sTarget = "#" + sUnitId;
        if( aGroup.vaRef.some(( aRef ) => (
          aRef.sKind === sKindTest && aRef.sTarget === sTarget
            && aRef.sReason === null
        ))){ return;}
        const aChange = { nInsert: aGroup.nInsert, sKind: sKindTest, sTarget };
        if( fbUnitExactlyCoversGroup(
          aMeasurement, sPath, aGroup, asInScope
        )){ vaAdd.push( aChange );}
        else{ vaSkip.push({ ...aChange, sPath });}
      });
    });
    const fzTarget = ( aA, aB ) => (
      aA.nInsert - aB.nInsert || aA.sTarget.localeCompare( aB.sTarget )
    );
    return {
      vaAdd: Array.from( new Map( vaAdd.map(( a ) => [
        a.nInsert + "\0" + a.sTarget, a
      ])).values()).sort( fzTarget ),
      vaSkip: Array.from( new Map( vaSkip.map(( a ) => [
        a.nInsert + "\0" + a.sTarget, a
      ])).values()).sort( fzTarget )
    };
  }

  // @implements s-3smw7c@122e254
  fRefuse( sWhere, sReason ){
    this.vsOut.push( sWhere + "  refused: " + sReason );
    this.acCount.refused++;
  }

  fRefuseLines( sPathConfirm, vaLine, sReason ){
    vaLine.forEach(( aLine ) => this.fRefuse(
      sPathConfirm + ":" + aLine.nLine, sReason
    ));
  }

  // @implements s-b2wi6l@57c601c
  // @tested-by #t-st232z
  // @tested-by #t-tvnv7x
  fsTextOnDisk( sPath ){
    try{
      return fs.readFileSync( path.join( this.sDirRoot, sPath ), "utf8" );
    }
    catch( xErr ){ return null;}
  }

  // @implements s-97oh4r@a333fff
  // @implements s-0dezvq@81ba7b7
  // @implements s-b2wi6l@57c601c
  // @tested-by #t-uuiowa
  // @tested-by #t-02tmo6
  // @tested-by #t-st232z
  // @tested-by #t-tvnv7x
  fsReasonForPlan( aPlan, aEdited ){
    if( aPlan.vsTargetImpl.length > 0
      && !fbHeaderPlace( aPlan.sPath, aPlan.sText )
    ){ return "no header place";}
    if( !fbEditResolves( this.aModel, aPlan.sPath, aEdited )){
      return "would not resolve";
    }
    return this.fsTextOnDisk( aPlan.sPath ) === aPlan.sText
      ? null
      : "changed during run";
  }

  // @implements s-bswa11@b061415
  // @tested-by #t-67yo0k
  fsOutForChange( sPath, aChange ){
    return sPath + ":" + aChange.nLine + "  " + aChange.sOut;
  }

  // @implements s-yua8vz@7373601
  // @implements s-8qoeyd@9f39652
  // @implements s-lqs3hw@4ca074c
  // @tested-by #t-c6ncdb
  // @tested-by #t-a2abt2
  // @tested-by #t-1ra4rx
  fbWritePlan( aPlan, fRefused ){
    const aEdited = faEdited( aPlan );
    if( aEdited.vaChange.length > 0 ){
      const sReason = this.fsReasonForPlan( aPlan, aEdited );
      if( sReason !== null ){
        fRefused( sReason );
        return false;
      }
      fs.writeFileSync( path.join( this.sDirRoot, aPlan.sPath ), aEdited.sText );
      aEdited.vaChange
        .sort(( aA, aB ) => aA.nLine - aB.nLine )
        .forEach(( aChange ) => {
          this.vsOut.push( this.fsOutForChange( aPlan.sPath, aChange ));
          if( aChange.sKind === sKindTest ){ this.acCount.tested++;}
          else if( aChange.sOut.startsWith( "~" )){ this.acCount.restamped++;}
          else{ this.acCount.added++;}
        });
    }
    aEdited.vaSkip.forEach(( aSkip ) => {
      this.vsOut.push( aPlan.sPath + ":" + aSkip.nLine
        + "  skipped @tested-by " + aSkip.sTarget
        + "  cannot express measured region without widening" );
      this.acCount.skipped++;
      });
    return true;
  }

  // @implements s-yua8vz@7373601
  // @implements s-txnavs@85a2c4c
  faPlanForLines( sPath, vaLine ){
    const vaRef = this.fvaRefForPath( sPath );
    const asIdResolving = this.fasIdResolving( sPath );
    const vaLineWrite = vaLine.filter(( aLine ) => (
      !asIdResolving.has( aLine.sId )
    ));
    const vaRestamp = vaLineWrite.flatMap(( aLine ) => vaRef
      .filter(( aRef ) => (
        aRef.sKind === sKindImpl && aRef.sReason === sReasonStale
        && aRef.sTarget === aLine.sId
      ))
      .map(( aRef ) => ({
        nLine: aRef.nLine,
        sId: aLine.sId,
        sHashOld: aRef.sStamp,
        sHashNew: aLine.sHash
      })));
    const vsTargetImpl = vaLineWrite
      .filter(( aLine ) => !vaRestamp.some(( a ) => a.sId === aLine.sId ))
      .map(( aLine ) => aLine.sId + "@" + aLine.sHash );
    return {
      sPath,
      sText: this.asTextForPath.get( sPath ),
      vaRef,
      vaRestamp,
      vsTargetImpl,
      ...(() => {
        const aTest = vaLineWrite.length === 0
          ? { vaAdd: [], vaSkip: [] }
          : this.fvaTestMissing( sPath, new Set( vaLineWrite.map(( a ) => (
          a.sId
          ))));
        return { vaTestAdd: aTest.vaAdd, vaTestSkip: aTest.vaSkip };
      })(),
      vaLineWrite
    };
  }

  // @implements s-ck7s5x@7b81fa6
  // @implements s-gj3tfl@fb293e7
  // @implements s-pzjwup@6654181
  // @implements s-pyr21s@b5afae0
  // @implements s-yua8vz@7373601
  // @implements s-cgc0vb@ecec457
  // @implements s-0m5r6m@7d5188e
  // @tested-by #t-a2abt2
  // @tested-by #t-ysshej
  // @tested-by #t-wduoqq
  fvaLineAccepted( sPathConfirm, vaLine ){
    const asKey = new Set();
    return vaLine
      .filter(( aLine ) => aLine.sVerdict === "y" )
      .map(( aLine ) => ({ ...aLine, sPath: this.fsPathRel( aLine.sPath ) }))
      .filter(( aLine ) => {
        const sKey = aLine.sId + "@" + aLine.sHash + " " + aLine.sPath;
        if( asKey.has( sKey )){ return false;}
        asKey.add( sKey );
        const sReason = fsReasonForLine( this.aModel, this.asPathImpl, aLine );
        if( sReason === null ){ return true;}
        this.fRefuse( sPathConfirm + ":" + aLine.nLine, sReason );
        return false;
      });
  }

  // @implements s-ck7s5x@7b81fa6
  // @implements s-gj3tfl@fb293e7
  // @implements s-pyr21s@b5afae0
  // @implements s-yua8vz@7373601
  // @implements s-i3n7xx@d0584be
  // @implements s-0m5r6m@7d5188e
  fApply( sPathConfirm, vaLine ){
    const avaLineForPath = new Map();
    this.fvaLineAccepted( sPathConfirm, vaLine ).forEach(( aLine ) => {
      if( !avaLineForPath.has( aLine.sPath )){
        avaLineForPath.set( aLine.sPath, []);
      }
      avaLineForPath.get( aLine.sPath ).push( aLine );
    });
    Array.from( avaLineForPath.keys()).sort().forEach(( sPath ) => {
      const aPlan = this.faPlanForLines( sPath, avaLineForPath.get( sPath ));
      this.fbWritePlan( aPlan, ( sReason ) => this.fRefuseLines(
        sPathConfirm, aPlan.vaLineWrite, sReason
      ));
    });
  }

  // @implements s-i3n7xx@d0584be
  // @implements s-6ch142@e8eeb9b
  // @implements s-ysdk89@717c1d5
  // @implements s-tq6by8@5f0be54
  // @tested-by #t-porchg
  // @tested-by #t-oou1ck
  // @tested-by #t-2boz62
  // @tested-by #t-mrmu4j
  // @tested-by #t-1ra4rx
  fTestedBy( vsPath ){
    vsPath.forEach(( sPath ) => this.fbWritePlan({
      sPath,
      sText: this.asTextForPath.get( sPath ),
      vaRef: this.fvaRefForPath( sPath ),
      vaRestamp: [],
      vsTargetImpl: [],
      ...(() => {
        const aTest = this.fvaTestMissing( sPath, new Set());
        return { vaTestAdd: aTest.vaAdd, vaTestSkip: aTest.vaSkip };
      })()
    }, ( sReason ) => this.fRefuse( sPath, sReason )));
  }

  // @implements s-bswa11@b061415
  // @implements s-ysdk89@717c1d5
  fsReport(){
    return this.vsOut.concat([
      "Applied: " + this.acCount.added + " added, "
      + this.acCount.restamped + " re-stamped, "
      + this.acCount.tested + " tested-by, "
      + this.acCount.skipped + " skipped, "
      + this.acCount.refused + " refused"
    ]).join( "\n" ) + "\n";
  }
}

module.exports = { faConfirmParsed, LinkWriter };
