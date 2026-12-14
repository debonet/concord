"use strict";

const {
  reRefId, reRefLabel, sTypeRoot, fsTypeLine
} = require( "./artifact-reference-syntax.js" );
const { favxGrouped } = require( "./artifact-model-helpers.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "./specification-link-policy.js"
);

// @implements s-9q4j2v
// @implements s-9b6a12
// @implements s-v20yz5
// @implements s-mig035
// #im-2a337390
// @tested-by #ut-hc7q2d
// @tested-by #ut-vr2ok3
const faRefParsed = ( sRef ) => {
  const vsId = sRef.match( reRefId );
  if( vsId !== null ){
    return {
      sRef,
      sId: vsId[ 1 ],
      sStamp: vsId[ 1 ][ 0 ] === "m" ? null : vsId[ 2 ] || null,
      sLabel: null,
      sType: vsId[ 1 ][ 0 ]
    };
  }
  const vsLabel = sRef.match( reRefLabel );
  return vsLabel === null
    ? null
    : {
      sRef, sId: null, sStamp: null, sLabel: vsLabel[ 2 ], sType: vsLabel[ 1 ]
    };
};

const fsKeyLabel = ( sPath, sType, sLabel ) => (
  sPath + "\n" + sType + "-" + sLabel
);

// @implements s-5w8r1c
// #im-7f434e38
// @tested-by #ut-4k0m2w
// @tested-by #ut-v59yg6
const favaMarkerForLabel = ( vaMarker ) => favxGrouped(
  vaMarker.filter(( aMarker ) => (
    aMarker.bPlaceholder && !aMarker.bMalformed && aMarker.sLabel !== ""
  )),
  ( aMarker ) => fsKeyLabel( aMarker.sPath, aMarker.sType, aMarker.sLabel ),
  ( aMarker ) => aMarker
);

const faLineForId = ( aIndex, sId ) => {
  const vaPlace = aIndex.avaMarkerForId.get( sId ) || [];
  const vaBody = aIndex.avaMarkerForBody.get( sId.slice( 2 )) || [];
  const sIdRetyped = vaPlace.length === 0 && vaBody.length === 1
    ? vaBody[ 0 ].sId
    : null;
  return {
    aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
    cPlace: vaPlace.length,
    sIdRetyped,
    aNamed: vaBody.length === 0 ? null : vaBody[ 0 ]
  };
};

const fsReasonRetyped = ( sIdRetyped ) => (
  "retyped: now " + sIdRetyped + ", a line of type "
  + fsTypeLine( sIdRetyped[ 0 ])
);

const fsReasonForFound = ( aFound, sNone, sTwice ) => {
  if( aFound.cPlace > 1 ){ return sTwice;}
  if( aFound.sIdRetyped !== null ){
    return fsReasonRetyped( aFound.sIdRetyped );
  }
  return aFound.aLine === null ? sNone : null;
};

// @implements s-3m6k9d
// @implements s-gq9hu3
// @implements s-3vhy40
// @implements s-wakfil
// #im-727af81b
// @tested-by #ut-1t7inp
// @tested-by #ut-ot0331
const faTargetForLabel = ( aRef, aMarker, aCtx ) => {
  const vaTarget = aCtx.avaMarkerForLabel.get(
    fsKeyLabel( aMarker.sPath, aRef.sType, aRef.sLabel )
  ) || [];
  return {
    aTarget: vaTarget.length === 1 ? vaTarget[ 0 ] : null,
    sIdRetyped: null,
    sReason: vaTarget.length === 0
      ? "names a label marked nowhere"
      : vaTarget.length > 1 ? "names a label marked twice" : null
  };
};

// @implements s-3m6k9d
// @implements s-3b2fc6
// @implements s-bdf164
// #im-bc9eeb03
// @tested-by #ut-8il33p
const faTargetForRefId = ( aRef, aCtx ) => {
  const aFound = faLineForId( aCtx, aRef.sId );
  return {
    aTarget: aFound.aLine,
    sIdRetyped: aFound.sIdRetyped,
    sReason: fsReasonForFound(
      aFound, "names an id marked nowhere", "names an id marked twice"
    )
  };
};

// @implements s-3m6k9d
// #im-183cda12
// @tested-by #ut-cjm5ug
// @tested-by #ut-n8s6ra
const faTargetForRef = ( aRef, aMarker, aCtx ) => {
  const aFound = aRef.sId === null
    ? faTargetForLabel( aRef, aMarker, aCtx )
    : faTargetForRefId( aRef, aCtx );
  if( aFound.aTarget === null ){
    return aFound;
  }
  if( aFound.aTarget.sType === "s" && aRef.sStamp !== null
    && !fbLegacySpecificationLinkHashes()){
    return {
      ...aFound,
      aTarget: null,
      sReason: "hash-qualified specification reference is no longer supported"
    };
  }
  if( sTypeRoot.includes( aFound.aTarget.sType )){ return aFound;}
  return {
    aTarget: null,
    sIdRetyped: null,
    sReason: "names a line of type " + fsTypeLine( aFound.aTarget.sType )
  };
};

// @implements s-8f2n5x
// #im-af4a3656
// @tested-by #ut-1fgzjl
const sArch = "arch";
const fsReasonForForm = ( vsEntry ) => {
  if( vsEntry.filter(( sEntry ) => sEntry === sArch ).length > 1 ){
    return "arch written twice";
  }
  return vsEntry.every(( sEntry ) => (
    sEntry === sArch || faRefParsed( sEntry ) !== null
  ))
    ? null
    : "not a root list";
};

// @implements s-6or7az
// #im-d4c944d6
// @tested-by #it-ptykpo
// @tested-by #ut-jck875
const fsReasonForRefs = ( vaRef, aMarker ) => {
  const aRefBad = vaRef.find(( aRef ) => aRef.sReason !== null );
  if( aRefBad !== undefined ){ return aRefBad.sReason;}
  if( vaRef.some(( aRef ) => aRef.aTarget === aMarker )){
    return "names its own statement";
  }
  const cTarget = new Set( vaRef.map(( aRef ) => aRef.aTarget )).size;
  return cTarget < vaRef.length ? "names the same statement twice" : null;
};

const fsReasonRetypedForRefs = ( vaRef ) => {
  const aRef = vaRef.find(( aRefT ) => aRefT.sIdRetyped !== null );
  return aRef === undefined
    ? null
    : "names " + aRef.sId + ", " + fsReasonRetyped( aRef.sIdRetyped );
};

// @implements s-1c7v4m
// @implements s-je03s2
// #im-807a5fbc
// @tested-by #ut-hsnyfd
// @tested-by #ut-f2vb9c
const faListForMarker = ( aMarker, aCtx ) => {
  const vsEntry = aMarker.sList.split( "," );
  const nArch = vsEntry.indexOf( sArch );
  const aList = {
    aMarker,
    bArch: nArch >= 0,
    nArch,
    vaRef: [],
    sReason: null,
    sReasonBase: null,
    bIdAbsent: false
  };
  if( aMarker.sType === "p" ){
    const sReason = "root list on a line of type " + fsTypeLine( "p" );
    return { ...aList, bArch: false, sReason, sReasonBase: sReason };
  }
  const sReasonForm = fsReasonForForm( vsEntry );
  if( sReasonForm !== null ){
    return { ...aList, sReason: sReasonForm, sReasonBase: sReasonForm };
  }
  const vsRef = vsEntry.filter(( sEntry ) => sEntry !== sArch );
  const vaRef = vsRef.map( faRefParsed ).map(( aRef ) => ({
    ...aRef, ...faTargetForRef( aRef, aMarker, aCtx )
  }));
  const sReasonBase = fsReasonForRefs(
    vaRef.filter(( aRef ) => aRef.sIdRetyped === null ), aMarker
  );
  return {
    ...aList,
    vaRef,
    sReasonBase,
    sReason: sReasonBase || fsReasonRetypedForRefs( vaRef ),
    bIdAbsent: vaRef.some(( aRef ) => (
      aRef.sId !== null && !aCtx.avaMarkerForId.has( aRef.sId )
    ))
  };
};

// @implements s-2r9d5w
// #im-d518d71a
// @tested-by #it-n08ew2
// @tested-by #ut-npglt7
const sReasonCycleList = "leads back to itself through its roots";
const sReasonCycleInclusion = "lies on a cycle of root references";
const sReasonInclusionForm = "not in the form {s-xxxxxx}";

const favaNextForRefs = ( vaList, vaInclusion ) => {
  const avaNext = new Map();
  const fAdd = ( aFrom, aTo ) => {
    let vaNext = avaNext.get( aFrom );
    if( vaNext === undefined ){
      vaNext = [];
      avaNext.set( aFrom, vaNext );
    }
    vaNext.push( aTo );
  };
  vaList
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef.forEach(( aRef ) => (
      fAdd( aList.aMarker, aRef.aTarget )
    )));
  vaInclusion
    .filter(( aIncl ) => aIncl.sReason === null )
    .forEach(( aIncl ) => fAdd( aIncl.aMarker, aIncl.aTarget ));
  return avaNext;
};

const faCycleIndexForGraph = ( avaNext ) => {
  const asNode = new Set( avaNext.keys());
  avaNext.forEach(( vaNext ) => vaNext.forEach(( aTo ) => asNode.add( aTo )));
  const asSeen = new Set();
  const vaFinish = [];
  asNode.forEach(( aStart ) => {
    if( asSeen.has( aStart )){ return;}
    asSeen.add( aStart );
    const vaStack = [{ aNode: aStart, nNext: 0 }];
    while( vaStack.length > 0 ){
      const aTop = vaStack[ vaStack.length - 1 ];
      const vaNext = avaNext.get( aTop.aNode ) || [];
      if( aTop.nNext < vaNext.length ){
        const aTo = vaNext[ aTop.nNext++ ];
        if( !asSeen.has( aTo )){
          asSeen.add( aTo );
          vaStack.push({ aNode: aTo, nNext: 0 });
        }
      }
      else{
        vaFinish.push( aTop.aNode );
        vaStack.pop();
      }
    }
  });

  const avaPrevious = new Map();
  asNode.forEach(( aNode ) => avaPrevious.set( aNode, [] ));
  avaNext.forEach(( vaNext, aFrom ) => vaNext.forEach(( aTo ) => {
    avaPrevious.get( aTo ).push( aFrom );
  }));
  const aComponentForNode = new Map();
  const vaComponentSize = [];
  for( let n = vaFinish.length - 1; n >= 0; n-- ){
    const aStart = vaFinish[ n ];
    if( aComponentForNode.has( aStart )){ continue;}
    const nComponent = vaComponentSize.length;
    let cNode = 0;
    const vaTodo = [ aStart ];
    aComponentForNode.set( aStart, nComponent );
    while( vaTodo.length > 0 ){
      const aNode = vaTodo.pop();
      cNode++;
      ( avaPrevious.get( aNode ) || []).forEach(( aPrevious ) => {
        if( !aComponentForNode.has( aPrevious )){
          aComponentForNode.set( aPrevious, nComponent );
          vaTodo.push( aPrevious );
        }
      });
    }
    vaComponentSize.push( cNode );
  }
  const asCycleNode = new Set();
  aComponentForNode.forEach(( nComponent, aNode ) => {
    if( vaComponentSize[ nComponent ] > 1
      || ( avaNext.get( aNode ) || []).includes( aNode )
    ){
      asCycleNode.add( aNode );
    }
  });
  return { aComponentForNode, asCycleNode };
};

// @implements s-2r9d5w
// @implements s-bbaxpr
// #im-e11bab41
// @tested-by #it-n08ew2
// @tested-by #ut-q1gyef
const faRootRefsCycleMarked = ( vaList, vaInclusion ) => {
  const avaNext = favaNextForRefs( vaList, vaInclusion );
  const aCycles = faCycleIndexForGraph( avaNext );
  return {
    vaList: vaList.map(( aList ) => (
      aList.sReason === null && aCycles.asCycleNode.has( aList.aMarker )
        ? { ...aList, sReason: sReasonCycleList, sReasonBase: sReasonCycleList }
        : aList
    )),
    vaInclusion: vaInclusion.map(( aIncl ) => (
      aIncl.sReason === null
        && aCycles.asCycleNode.has( aIncl.aMarker )
        && aCycles.aComponentForNode.get( aIncl.aMarker )
          === aCycles.aComponentForNode.get( aIncl.aTarget )
        ? { ...aIncl, aTarget: null, sReason: sReasonCycleInclusion }
        : aIncl
    ))
  };
};

const fsReasonForInclusion = ( aFound, aMarker, asTargetList ) => {
  if( aFound.sReason !== null ){ return aFound.sReason;}
  if( aFound.aTarget === aMarker ){ return "names its own statement";}
  return asTargetList.has( aFound.aTarget )
    ? "names a line its root list also names"
    : null;
};

// @implements s-6p3k8a
// @implements s-dbf45f
// @implements s-bbaxpr
// #im-a65a5dac
// @tested-by #it-1x5jkd
// @tested-by #it-n08ew2
// @tested-by #ut-0xkkmk
const faInclusionResolved = ( aIncl, aMarker, aCtx, asTargetList ) => {
  const aFound = aIncl.aRef === null
    ? { aTarget: null, sReason: sReasonInclusionForm }
    : faTargetForRef( aIncl.aRef, aMarker, aCtx );
  const sReason = fsReasonForInclusion( aFound, aMarker, asTargetList );
  return {
    ...aIncl,
    aMarker,
    aTarget: sReason === null ? aFound.aTarget : null,
    sReason,
    bIdAbsent: aIncl.aRef !== null && aIncl.aRef.sId !== null
      && !aCtx.avaMarkerForId.has( aIncl.aRef.sId )
  };
};

// @implements s-6p3k8a
// #im-0e928f4d
// @tested-by #ut-iml4nk
// @tested-by #it-1x5jkd
const fvaInclusionForMarker = ( aMarker, aCtx, aList ) => {
  const asTargetList = new Set(( aList === undefined ? [] : aList.vaRef )
    .map(( aRef ) => aRef.aTarget )
    .filter( Boolean ));
  return aMarker.vaInclusion.map(( aIncl ) => (
    faInclusionResolved( aIncl, aMarker, aCtx, asTargetList )
  ));
};

// @implements s-m9rz74
// @implements s-2r9d5w
// @implements s-lkfk0g
// #im-be0e4b25
// @tested-by #ut-xecqcn
// @tested-by #ut-v8r7k2
// @tested-by #ut-g5m2vz
const faRootRefs = ( aModel ) => {
  const aCtx = {
    avaMarkerForId: aModel.avaMarkerForId,
    avaMarkerForBody: aModel.avaMarkerForBody,
    avaMarkerForLabel: favaMarkerForLabel( aModel.vaMarker )
  };
  const vaMarkerWell = aModel.vaMarker.filter(( aMarker ) => (
    !aMarker.bMalformed
  ));
  const vaList = vaMarkerWell
    .filter(( aMarker ) => aMarker.sList !== null )
    .map(( aMarker ) => faListForMarker( aMarker, aCtx ));
  const alistForMarker = new Map( vaList.map(( aList ) => [
    aList.aMarker, aList
  ]));
  return faRootRefsCycleMarked( vaList, vaMarkerWell.flatMap(( aMarker ) => (
    fvaInclusionForMarker( aMarker, aCtx, alistForMarker.get( aMarker ))
  )));
};

// @implements s-95p3cr
// @implements s-gymqyq
// @implements s-13qcjo
// #im-c77e35fe
// @tested-by #ut-h3idfo
const favaConclusionForRefs = ( vaRefEntry, vaInclusion ) => {
  const avaConclusionForRoot = favxGrouped(
    vaRefEntry
      .map(( aEntry ) => ({
        aTarget: aEntry.aRef.aTarget, aMarker: aEntry.aMarker
      }))
      .concat( vaInclusion.filter(( aIncl ) => aIncl.sReason === null )),
    ( aEntry ) => aEntry.aTarget,
    ( aEntry ) => aEntry.aMarker
  );
  return new Map( Array.from( avaConclusionForRoot, ([ aRoot, vaC ]) => [
    aRoot, Array.from( new Set( vaC ))
  ]));
};

// @implements s-95p3cr
// #im-f70df12c
// @tested-by #ut-l22qpl
const fasMarkerRoot = ( aRootRefs ) => new Set( favaConclusionForRefs(
  fvaRefEntry( aRootRefs.vaList.filter(( aList ) => aList.sReason === null )),
  aRootRefs.vaInclusion
).keys());

// @implements s-8kf2td
// @implements s-gq9hu3
// #im-ba77dcc1
// @tested-by #ut-36yj9v
// @tested-by #ut-or3e42
const fvaLabelTwice = ( vaMarker ) => (
  Array.from( favaMarkerForLabel( vaMarker ).values())
    .filter(( vaPlace ) => vaPlace.length > 1 )
    .flat()
    .map(( aMarker ) => ({
      sPath: aMarker.sPath,
      nLine: aMarker.nLine,
      sText: aMarker.sToken,
      sReason: "label carried by two placeholders",
      bIdAbsent: false
    }))
);

// @implements s-9ydh4c
// @implements s-je03s2
// #im-a2fd4137
// @tested-by #ut-p92khq
const fvaRootBad = ( aRootRefs, vaMarker ) => (
  aRootRefs.vaList
    .filter(( aList ) => aList.sReason !== null )
    .map(( aList ) => ({
      sPath: aList.aMarker.sPath,
      nLine: aList.aMarker.nLine,
      sText: aList.aMarker.sToken,
      sReason: aList.sReason,
      bIdAbsent: aList.bIdAbsent
    }))
    .concat( aRootRefs.vaInclusion
      .filter(( aIncl ) => aIncl.sReason !== null )
      .map(( aIncl ) => ({
        sPath: aIncl.sPath,
        nLine: aIncl.nLine,
        sText: aIncl.sWritten,
        sReason: aIncl.sReason,
        bIdAbsent: aIncl.bIdAbsent
      })))
    .concat( fvaLabelTwice( vaMarker ))
    .sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ))
);

// @implements s-q2g7k8
// @implements s-6p2zp4
// @implements s-2vyccd
// @implements s-6bdfc8
// #im-b4918c33
// @tested-by #ut-8celul
const fabSatisfiedForMarker = ( avaConclusionForRoot, asIdProved, asOwn ) => {
  const abSatisfied = new Map();
  const fbSatisfied = ( aMarker ) => {
    if( !abSatisfied.has( aMarker )){
      const vaConclusion = avaConclusionForRoot.get( aMarker );
      abSatisfied.set( aMarker, (
        ( aMarker.sType === "s" && asIdProved.has( aMarker.sId ))
        || asOwn.has( aMarker )
        || ( vaConclusion !== undefined && vaConclusion.every( fbSatisfied ))
      ));
    }
    return abSatisfied.get( aMarker );
  };
  return fbSatisfied;
};

// @implements s-w3g8d1
// @tested-by #ut-iwizpe
// #im-7e12e3fd
const fvaRefEntry = ( vaListValid ) => vaListValid.flatMap(( aList ) => (
  aList.vaRef.map(( aRef ) => ({
    sPath: aList.aMarker.sPath, aMarker: aList.aMarker, aRef
  }))
));

// @implements s-4gd2xy
// #im-dbe7f9cc
// @tested-by #ut-2qoqcd
const faRootForMarker = ( aMarker, avaConclusionForRoot, fbSatisfied ) => {
  const vaConclusion = avaConclusionForRoot.get( aMarker ).map((
    aConclusion
  ) => ({ aMarker: aConclusion, bSatisfied: fbSatisfied( aConclusion ) }));
  const cSatisfied = vaConclusion.filter(( aC ) => aC.bSatisfied ).length;
  return {
    sPath: aMarker.sPath,
    aMarker,
    vaConclusion,
    cSatisfied,
    bCovered: cSatisfied === vaConclusion.length
  };
};

// @implements s-rq89wb
// @implements s-kgnjaq
// @implements s-irfhbh
// @implements s-8haq5h
// @implements s-cp0cte
// @implements s-jie6z5
// @implements s-lqyq1i
// @implements s-4qzv8p
// @implements s-jvsu3w
// #im-e406af26
// @tested-by #ut-1cv493
// @tested-by #ut-q7d3lp
// @tested-by #ut-ek3241
// @tested-by #it-rwnyd2
const faRoots = ( aModel, asIdProved ) => {
  const aRootRefs = aModel.aRootRefs || faRootRefs( aModel );
  const vaList = aRootRefs.vaList;
  const vaListValid = vaList.filter(( aList ) => aList.sReason === null );
  const vaRefEntry = fvaRefEntry( vaListValid );
  const avaConclusionForRoot = favaConclusionForRefs(
    vaRefEntry, aRootRefs.vaInclusion
  );
  const fbSatisfied = fabSatisfiedForMarker(
    avaConclusionForRoot,
    asIdProved,
    aModel.aLines === undefined
      ? new Set()
      : aModel.aLines.asMarkerSatisfiedOwn
  );
  return {
    fbSatisfied,
    alistForMarker: new Map(
      vaList
        .filter(( aList ) => aList.sReasonBase === null )
        .map(( aList ) => [ aList.aMarker, aList ])
    ),
    vaInclusion: aRootRefs.vaInclusion,
    asMarkerRoot: new Set( avaConclusionForRoot.keys()),
    vaRootBad: fvaRootBad( aRootRefs, aModel.vaMarker ),
    vaRoot: aModel.vaMarker
      .filter(( aMarker ) => avaConclusionForRoot.has( aMarker ))
      .map(( aMarker ) => (
        faRootForMarker( aMarker, avaConclusionForRoot, fbSatisfied )
      )),
    vaArch: vaListValid
      .filter(( aList ) => aList.bArch )
      .map(( aList ) => ({
        sPath: aList.aMarker.sPath,
        aMarker: aList.aMarker,
        vsRef: aList.vaRef.map(( aRef ) => aRef.sId || aRef.sRef )
      })),
    vaRederive: vaRefEntry.filter(( aEntry ) => (
      aEntry.aRef.sStamp !== null
      && ( aEntry.aRef.aTarget.sType !== "s"
        || fbLegacySpecificationLinkHashes())
      && aEntry.aRef.sStamp !== aEntry.aRef.aTarget.sHash
    )),
    vaUnstamped: vaRefEntry.filter(( aEntry ) => aEntry.aRef.sStamp === null )
  };
};

// @implements s-mr4w8q
// #im-4aef57b2
// @tested-by #ut-w0bh08
const fasIdProved = ( aModel ) => new Set(
  aModel.vaCallTest
    .flatMap(( aCall ) => aCall.vaStmt.map(( aStmt ) => aStmt.sId ))
);

module.exports = {
  favaNextForRefs,
  faCycleIndexForGraph,
  faRefParsed,
  favaMarkerForLabel,
  faTargetForLabel,
  faTargetForRefId,
  faTargetForRef,
  fsReasonForForm,
  faListForMarker,
  faInclusionResolved,
  fvaInclusionForMarker,
  faRootRefsCycleMarked,
  faRootRefs,
  fvaRefEntry,
  favaConclusionForRefs,
  fasMarkerRoot,
  faRootForMarker,
  fabSatisfiedForMarker,
  faRoots,
  fvaLabelTwice,
  fasIdProved
};
