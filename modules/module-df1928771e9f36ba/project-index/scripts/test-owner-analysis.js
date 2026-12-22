"use strict";

// @implements s-98jxk4
// @implements s-j8ahje
// #im-8206e9d0
// @tested-by #it-sasp7a
// @tested-by #it-t1e0hg
// @tested-by #ut-d7inuc
// @tested-by #ut-ncsnzw
const fsReasonForOwner = ( aOwner, asPathSpec ) => {
  if( aOwner.sPathOwner === null ){ return "malformed";}
  if( !asPathSpec.has( aOwner.sPathOwner )){ return "no such spec";}
  return aOwner.sPlace === "misplaced" ? "misplaced" : null;
};

const fvaUnresolvedForTest = ( aTest, asPathSpec ) => (
  aTest.vaOwner
    .map(( aOwner ) => ({
      sPath: aTest.sPath,
      nLine: aOwner.nLine,
      sText: aOwner.sText,
      sReason: fsReasonForOwner( aOwner, asPathSpec )
    }))
    .filter(( aEntry ) => aEntry.sReason !== null )
);

// @implements s-s7wgz7
// @implements s-n7deu7
// @tested-by #it-cq6dwi
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-etmemv
// #im-16720fa9
const fvaRemovableForTest = ( aTest ) => (
  !aTest.bFull
    ? []
    : aTest.vaOwner
      .filter(( aOwner ) => aOwner.sPlace !== "misplaced")
      .map(( aOwner ) => ({
        sPath: aTest.sPath, nLine: aOwner.nLine, sText: aOwner.sText
      }))
);

// @implements s-98jxk4
// @implements s-3pkw1n
// @implements s-n7deu7
// @implements s-85c4a1
// #im-00b7eed1
// @tested-by #it-sasp7a
// @tested-by #it-t1e0hg
// @tested-by #it-vepkio
// @tested-by #it-wxi8qo
// @tested-by #it-h84tw1
// @tested-by #it-d7phtz
// @tested-by #ut-sd0hey
// @tested-by #ut-ptnc29
const faOwnership = ( vaTestParsed, asPathSpec ) => ({
  vsPathNoOwner: vaTestParsed
    .filter(( aTest ) => !aTest.bFull && !aTest.vaOwner.some(( aOwner ) => (
      aOwner.sPlace === "file"
    )))
    .map(( aTest ) => aTest.sPath ),
  vaUnresolved: vaTestParsed.flatMap(( aTest ) => (
    fvaUnresolvedForTest( aTest, asPathSpec )
  )),
  vaRemovable: vaTestParsed.flatMap( fvaRemovableForTest )
});

const fbInScope = ( asPathScope, aEntry ) => (
  asPathScope === null || asPathScope.has( aEntry.sPath )
);

// @implements s-3pkw1n
// @implements s-14d9bc
// #im-72b0df26
// @tested-by #it-wxi8qo
// @tested-by #it-h84tw1
// @tested-by #it-d7phtz
// @tested-by #it-anttxs
// @tested-by #ut-0csmtw
const faOwnershipScoped = ( aOwnership, asPathScope ) => ({
  vsPathNoOwner: aOwnership.vsPathNoOwner.filter(( sPath ) => (
    fbInScope( asPathScope, { sPath })
  )),
  vaUnresolved: aOwnership.vaUnresolved.filter(( aEntry ) => (
    fbInScope( asPathScope, aEntry )
  )),
  vaRemovable: aOwnership.vaRemovable.filter(( aEntry ) => (
    fbInScope( asPathScope, aEntry )
  ))
});

const fbEncloses = ( aOuter, aInner ) => (
  aOuter.nStart <= aInner.nStart && aOuter.nEnd >= aInner.nEnd
);

// @implements s-s7wgz7
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-dkeozg
// #im-bd34b51f
const fasOwnerDerived = ( aCall ) => new Set(
  aCall.vaStmtCounted.map(( aStmt ) => aStmt.sPath )
);

// @implements s-pslzjw
// @implements s-op9bak
// @tested-by #it-xjngq2
// @tested-by #it-wxi8qo
// @tested-by #ut-aiymn5
// #im-33751851
const fasOwnerForCall = ( aTest, aCall ) => {
  const vaBlock = aTest.vaOwner.filter(( aOwner ) => (
    aOwner.sPlace === "block" && fbEncloses( aOwner.aCall, aCall )
  ));
  const fasPathOwner = ( vaOwner ) => new Set(vaOwner
    .filter(( aOwner ) => aOwner.sPathOwner !== null )
    .map(( aOwner ) => aOwner.sPathOwner ));
  if( vaBlock.length === 0 ){
    return fasPathOwner( aTest.vaOwner.filter(( aOwner ) => (
      aOwner.sPlace === "file"
    )));
  }
  const nStartNearest = Math.max(
    ...vaBlock.map(( aOwner ) => aOwner.aCall.nStart )
  );
  return fasPathOwner( vaBlock.filter(( aOwner ) => (
    aOwner.aCall.nStart === nStartNearest
  )));
};

// @implements s-pslzjw
// @implements s-s7wgz7
// @tested-by #it-wxi8qo
// @tested-by #it-cq6dwi
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-gwz6vb
// #im-226ea464
const faTestOwned = ( aTest ) => {
  const vaCallTest = aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" );
  const bFull = vaCallTest.length > 0
    && vaCallTest.every(( aCall ) => aCall.vaStmtCounted.length > 0 );
  return {
    ...aTest,
    bFull,
    vaCall: aTest.vaCall.map(( aCall ) => ({
      ...aCall,
      sPath: aTest.sPath,
      asOwner: bFull
        ? fasOwnerDerived( aCall )
        : fasOwnerForCall( aTest, aCall )
    }))
  };
};

module.exports = {
  faOwnership,
  faOwnershipScoped,
  fvaUnresolvedForTest,
  fvaRemovableForTest,
  fasOwnerDerived,
  fasOwnerForCall,
  faTestOwned
};
