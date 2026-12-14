"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsPosix } = require( "./spec-coverage-collect.js" );
const { faConfirmParsed } = require( "./link-propose-confirm.js" );
const { fsReasonForLine, faValidatedLines } = require(
  "./link-propose-apply-validation.js"
);

const reFileCss = /\.css$/;
const reFileHtml = /\.html?$/;
const reCharset = /^﻿?@charset/;
const sKindImpl = "implements";
const sKindTest = "tested-by";

class LinkWriter {
  // @implements s-6cz8na
  // @tested-by #ut-zvaax3
  // #im-a4e85c81
  constructor({
    sDirRoot, aModel, asTextForPath, asPathImpl, evidence,
    fvaCodeReferenceResolved
  }){
    this.sDirRoot = sDirRoot;
    this.aModel = aModel;
    this.asTextForPath = asTextForPath;
    this.asPathImpl = asPathImpl;
    this.evidence = evidence;
    this.fvaCodeReferenceResolved = fvaCodeReferenceResolved;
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

  // @implements s-6ch142
  // @implements s-aok5ze
  // @implements s-e77a44
  // @implements s-ilzqd7
  // @implements s-bt0p38
  // @implements s-rzukyl
  // #im-5399d67f
  // @tested-by #it-oupsqc
  // @tested-by #ut-qowa2k
  // @tested-by #it-qsnfih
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

  fRefuse( sWhere, sReason ){
    this.vsOut.push( sWhere + "  refused: " + sReason );
    this.acCount.refused++;
  }

  fRefuseLines( sPathConfirm, vaLine, sReason ){
    vaLine.forEach(( aLine ) => this.fRefuse(
      sPathConfirm + ":" + aLine.nLine, sReason
    ));
  }

  // @implements s-b2wi6l
  // #im-67a79192
  // @tested-by #it-st232z
  // @tested-by #it-tvnv7x
  // @tested-by #ut-to8qng
  fsTextOnDisk( sPath ){
    try{
      return fs.readFileSync( path.join( this.sDirRoot, sPath ), "utf8" );
    }
    catch( xErr ){ return null;}
  }

  // @implements s-97oh4r
  // @implements s-d8a5fe
  // @implements s-b2wi6l
  // #im-f3aa084e
  // @tested-by #it-uuiowa
  // @tested-by #it-02tmo6
  // @tested-by #it-st232z
  // @tested-by #it-tvnv7x
  // @tested-by #it-y4qzph
  // @tested-by #ut-4kpnew
  // @tested-by #ut-bx5cbp
  fsReasonForPlan(
    aPlan, aEdited, fbEditedResolves = fbEditResolves,
    fbCanPlaceHeader = fbHeaderPlace
  ){
    if( aPlan.vsTargetImpl.length > 0
      && !fbCanPlaceHeader( aPlan.sPath, aPlan.sText )
    ){ return "no header place";}
    if( !fbEditedResolves(
      this.aModel, aPlan.sPath, aEdited, this.fvaCodeReferenceResolved
    )){
      return "would not resolve";
    }
    return this.fsTextOnDisk( aPlan.sPath ) === aPlan.sText
      ? null
      : "changed during run";
  }

  // @implements s-7rz4pu
  // @tested-by #it-67yo0k
  // @tested-by #ut-qu14fk
  // #im-27410b93
  fsOutForChange( sPath, aChange ){
    return sPath + ":" + aChange.nLine + "  " + aChange.sOut;
  }

  // @implements s-lqs3hw
  // @implements s-bt0p38
  // #im-d0c3d271
  // @tested-by #it-1ra4rx
  // @tested-by #it-xvb95m
  // @tested-by #ut-v1niv4
  // @tested-by #it-24ue0i
  fbWritePlan( aPlan, fRefused, faEditedForPlan = faEdited ){
    const aEdited = faEditedForPlan( aPlan );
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

  // @implements s-yua8vz
  // @implements s-b5n1yc
  // @implements s-4qpv8c
  // @tested-by #ut-wq7fnx
  // #im-6832b453
  faPlanForLines( sPath, vaLine ){
    const vaRef = this.fvaRefForPath( sPath );
    const asIdResolving = this.fasIdResolving( sPath );
    const vaLineWrite = vaLine.filter(( aLine ) => (
      !asIdResolving.has( aLine.sId )
    ));
    const asAlreadyNamed = new Set( vaRef
      .filter(( aRef ) => aRef.sKind === sKindImpl
        && aRef.sReason !== "misplaced")
      .map(( aRef ) => aRef.sTarget ));
    const vsTargetImpl = Array.from( new Set( vaLineWrite
      .map(( aLine ) => aLine.sId )
      .filter(( sId ) => !asAlreadyNamed.has( sId ))));
    return {
      sPath,
      sText: this.asTextForPath.get( sPath ),
      vaRef,
      vaRestamp: [],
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

  // @implements s-pyr21s
  // @implements s-i3n7xx
  // @implements s-0m5r6m
  // #im-0ebffb2b
  // @tested-by #ut-uxf5ku
  // @tested-by #it-67yo0k
  fApply( sPathConfirm, vaLine ){
    const avaLineForPath = new Map();
    const aValidated = faValidatedLines({
      aModel: this.aModel,
      asPathImpl: this.asPathImpl,
      fsPathRel: this.fsPathRel.bind( this ),
      sPathConfirm,
      vaLine
    });
    aValidated.vaRefused.forEach(( aRefusal ) => this.fRefuse(
      aRefusal.sWhere, aRefusal.sReason
    ));
    aValidated.vaAccepted.forEach(( aLine ) => {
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

  // @implements s-6ch142
  // @tested-by #it-porchg
  // @tested-by #it-oou1ck
  // @tested-by #it-2boz62
  // @tested-by #it-mrmu4j
  // @tested-by #it-qsnfih
  // @tested-by #ut-fr090d
  // #im-cc4ee4d2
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

  // @implements s-7rz4pu
  // @implements s-491kbz
  // #im-3999005a
  // @tested-by #ut-ouikix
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

const fsDirective = ( sPath, sKind, sTarget ) => {
  const sBody = "@" + sKind + " " + sTarget;
  if( /\.(?:sh|bash)$/.test( sPath )){ return "# " + sBody;}
  if( reFileCss.test( sPath )){ return "/* " + sBody + " */";}
  if( reFileHtml.test( sPath )){ return "<!-- " + sBody + " -->";}
  return "// " + sBody;
};

// @implements s-97oh4r
// #im-cef7731d
// @tested-by #it-uuiowa
// @tested-by #ut-gjm02w
const fbHeaderPlace = ( sPath, sText ) => (
  !( reFileCss.test( sPath ) && reCharset.test( sText ))
);

// @implements s-68w9rn
// @implements s-mfht72
// #im-13af9a95
// @tested-by #it-oupsqc
// @tested-by #it-uuiowa
// @tested-by #ut-yhxthq
const fnInsertAt = ( vsLine, vaRef ) => {
  const vaHeader = vaRef.filter(( aRef ) => aRef.bFileWide );
  if( vaHeader.length > 0 ){
    return Math.max( ...vaHeader.map(( aRef ) => aRef.nLine ));
  }
  return vsLine[ 0 ].startsWith( "#!" ) ? 1 : 0;
};

// @implements s-cba223
// @implements s-68w9rn
// @implements s-e77a44
// @implements s-68w9rn
// @implements s-mfht72
// @implements s-lqs3hw
// @implements s-mk2wj9
// #im-44c69f13
// @tested-by #it-c6ncdb
// @tested-by #it-67yo0k
// @tested-by #it-02tmo6
// @tested-by #it-1ra4rx
// @tested-by #it-uuiowa
// @tested-by #it-24ue0i
// @tested-by #ut-lf8s4j
const faEdited = ( aPlan ) => {
  const bCrlf = aPlan.sText.includes( "\r\n" );
  const vsLine = aPlan.sText.split( "\n" );
  const vaChange = [];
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

// @implements s-d8a5fe
// @implements s-6901e1
// #im-edee0a3d
// @tested-by #it-02tmo6
// @tested-by #ut-9o8g9z
const fbEditResolves = ( aModel, sPath, aEdited, fvaResolvedReference ) => {
  if( typeof fvaResolvedReference !== "function" ){ return false;}
  const vaRef = fvaResolvedReference({
    ...aModel, vaCode: [{ sPath, sText: aEdited.sText }]
  });
  return aEdited.vaChange.every(( aChange ) => vaRef.some(( aRef ) => (
    aRef.nLine === aChange.nLine
    && aRef.sKind === aChange.sKind
    && ( aChange.sTarget === undefined
      || ( aChange.sKind === sKindImpl
        ? aRef.sId === aChange.sTarget
        : aRef.sTarget === aChange.sTarget ))
    && aRef.sReason === null
  )));
};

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

// @implements s-6bjsoh
// @implements s-ilzqd7
// #im-cd1b0e20
// @tested-by #ut-hbm18v
// @tested-by #ut-bw8hxh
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

module.exports = {
  faConfirmParsed, faEdited, fbHeaderPlace, fnInsertAt, fbUnitExactlyCoversGroup,
  fsReasonForLine, fbEditResolves, LinkWriter
};
