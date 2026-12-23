"use strict";

const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);

const fsTextRetyped = ( sText, vaRef ) => sText.split( "\n" )
  .map(( sLine, n ) => vaRef
    .filter(( aRef ) => aRef.nLine === n + 1 )
    .reduce(( sAcc, aRef ) => {
      const sTarget = ( aRef.sTarget
        + ( aRef.sStamp ? "@" + aRef.sStamp : "" )
      ).replace( /[.*+?^${}()|[\]\\]/g, "\\$&" );
      return sAcc.replace(
        new RegExp( "(@" + aRef.sKind + "\\s+)" + sTarget ),
        "$1" + aRef.sIdRetyped
      );
    }, sLine ))
  .join( "\n" );

const fsRewritten = ( sPath, nLine, sIdOld, sIdNew ) => (
  sPath + ":" + nLine + "  " + sIdOld + " -> " + sIdNew + "\n"
);

// @implements s-20552a
// @implements s-68ab71
// @implements s-7ty0x7
// @implements s-bi88st
// #im-e6eab71a
// @tested-by #ut-x0kbb2
const fvsLineAssignTestSpecificationLinks = ( reader, aModel ) => {
  if( !fbLegacySpecificationLinkHashes()){ return []; }
  return aModel.vaTestParsed.flatMap(( aTest ) => {
    const vaRef = aTest.vaLink.concat( aTest.vaGuard, aTest.vaImplements )
      .filter(( aRef ) => aRef.sHash !== ""
        && aRef.sId?.startsWith( "s-" ))
      .map(( aRef ) => ({
        ...aRef,
        sKind: aRef.bGuard ? "guards"
          : aTest.vaImplements.includes( aRef ) ? "implements" : "proves",
        sTarget: aRef.sId,
        sStamp: aRef.sHash,
        sIdRetyped: aRef.sId
      }));
    if( vaRef.length === 0 ){ return []; }
    const sText = fsTextRetyped( aTest.sText, vaRef );
    if( sText !== aTest.sText ){ reader.fWriteText( aTest.sPath, sText ); }
    return vaRef.map(( aRef ) => fsRewritten(
      aTest.sPath, aRef.nLine, aRef.sTarget + "@" + aRef.sStamp,
      aRef.sIdRetyped
    ));
  });
};

module.exports = { fvsLineAssignTestSpecificationLinks };
