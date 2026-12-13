"use strict";

// @implements s-q61vzh
// @implements s-mdie6i
// @implements s-l1ejuq
// @implements s-iib1an
// @implements s-x8rqkl
// @implements s-jd1hx6
// #im-d3c5de9b
// @tested-by #it-scat3g
// @tested-by #it-042u4c
// @tested-by #ut-3m7o39
// @tested-by #ut-5o935s
const fsClaimForMarker = ( aMarker ) => (
  aMarker.sTextIncluded === undefined
    ? aMarker.sText : aMarker.sTextIncluded
);

const fvaClaimForModel = ( aModel, faRoots ) => {
  const asObsoleteSpec = new Set(( aModel.vaObsoleteSpec || [])
    .map(( aEntry ) => aEntry.sId ));
  const vaSpec = aModel.vaMarker.filter(( aMarker ) => (
    aMarker.sType === "s" && !asObsoleteSpec.has( aMarker.sId )
  ));
  const maAnchorForSpec = new Map();
  vaSpec.forEach(( aMarker ) => {
    const sId = aMarker.sId === null ? aMarker.sIdPart : aMarker.sId;
    const asAnchor = aModel.aLines.vaImplements
      .filter(( aRef ) => aRef.sId === sId && !aRef.bTest )
      .map(( aRef ) => "code:" + ( aRef.sPathCode || aRef.sPath ));
    aModel.vaTestParsed.forEach(( aTest ) => {
      aTest.vaCall.filter(( aCall ) => aCall.sKind === "test"
        && aCall.vaStmtLinked.some(( aStmt ) => aStmt.sId === sId ))
        .forEach(( aCall ) => asAnchor.push(
          "test:" + aTest.sPath + ":" + ( aCall.nLine + 1 )
        ));
    });
    maAnchorForSpec.set( sId, Array.from( new Set( asAnchor )).sort());
  });

  const vaClaim = vaSpec.map(( aMarker ) => ({
    sType: "s", aMarker, asAnchor: maAnchorForSpec.get(
      aMarker.sId === null ? aMarker.sIdPart : aMarker.sId
    )
  }));
  const aRoot = faRoots( aModel, new Set()).vaRoot;
  // @implements s-4ourqh
  // #im-88e321e0
  // @tested-by #it-jkvy9n
  // @tested-by #ut-04hbbi
  // @tested-by #it-3xnawt
  // @tested-by #it-bgfibg
  const asSuperseded = new Set(( aModel.vaSupersession || [])
    .map(( aEntry ) => aEntry.sOld ));
  aModel.vaMarker.filter(( aMarker ) => (
    aMarker.sType === "m" && !asSuperseded.has( aMarker.sId )
  )).forEach(( aMarker ) => {
    const aFound = aRoot.find(( aEntry ) => aEntry.aMarker === aMarker );
    const asAnchor = aFound === undefined ? [] : aFound.vaConclusion
      .filter(( aConclusion ) => aConclusion.aMarker.sType === "s" )
      .flatMap(( aConclusion ) => maAnchorForSpec.get( aConclusion.aMarker.sId ) || []);
    vaClaim.push({ sType: "m", aMarker, asAnchor: Array.from( new Set( asAnchor )).sort() });
  });

  aModel.vaMarker.filter(( aMarker ) => aMarker.sType === "g" ).forEach(( aMarker ) => {
    const sId = aMarker.sId === null ? aMarker.sIdPart : aMarker.sId;
    const asAnchor = [];
    aModel.aLines.vaFollows.filter(( aRef ) => (
      aRef.sId === sId && aRef.sReason === null && !aRef.bStale
    )).forEach(( aRef ) => {
      const aTest = aModel.vaTestParsed.find(( aEntry ) => (
        aEntry.sPath === ( aRef.sPathCode || aRef.sPath )
      ));
      if( aTest !== undefined ){
        const vnLineStart = [ 0 ];
        aTest.sText.split( "\n" ).forEach(( sLine ) => {
          vnLineStart.push( vnLineStart[ vnLineStart.length - 1 ] + sLine.length + 1 );
        });
        const nRefOffset = vnLineStart[ Math.max( 0, aRef.nLine - 1 )] || 0;
        const vaCall = aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" );
        const vaOwningCall = vaCall.filter(( aCall ) => (
          nRefOffset >= aCall.nStart && nRefOffset < aCall.nEnd
        ));
        ( vaOwningCall.length === 0 ? vaCall : vaOwningCall ).forEach(( aCall ) => (
          asAnchor.push( "test:" + aTest.sPath + ":" + ( aCall.nLine + 1 ))
        ));
      } else {
        asAnchor.push( "code:" + aRef.sPath );
      }
    });
    vaClaim.push({ sType: "g", aMarker, asAnchor: Array.from( new Set( asAnchor )).sort() });
  });

  return vaClaim.map(( aClaim ) => ({
    sType: aClaim.sType,
    sPath: aClaim.aMarker.sPath,
    nLine: aClaim.aMarker.nLine,
    sId: aClaim.aMarker.sId === null
      ? aClaim.aMarker.sIdPart : aClaim.aMarker.sId,
    sText: fsClaimForMarker( aClaim.aMarker ),
    asAnchor: aClaim.asAnchor
  })).filter(( aClaim ) => aClaim.asAnchor.length > 0 );
};

module.exports = { fvaClaimForModel };
