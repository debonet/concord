"use strict";

// @implements s-2ca1f7
// @tested-by #it-pltdm9
// @tested-by #ut-2nxk7c
// #im-04c72e9b
const fasIdStmtForSpec = ( aModel, sPathSpec ) => new Set(
  Array.from( aModel.avaMarkerForId )
    .filter(([, vaMarker ]) => vaMarker.some(( aMarker ) => (
      aMarker.sType === "s" && aMarker.sPath === sPathSpec
    )))
    .map(([ sId ]) => sId)
);

// @implements s-2ca1f7
// @tested-by #it-pltdm9
// @tested-by #ut-93pxq5
// #im-a5106da3
const fasPathNaming = ( vaTestParsed, sPathSpec ) => new Set(
  vaTestParsed
    .filter(( aTest ) => aTest.vaOwner.some(( aOwner ) => (
      aOwner.sPathOwner === sPathSpec
    )))
    .map(( aTest ) => aTest.sPath)
);

// @implements s-2ca1f7
// @implements s-aku8n2
// @tested-by #ut-zgglbi
// @tested-by #it-c8ib35
// #im-81233e9e
const fasPathLinking = ( vaLink, asIdStmt ) => new Set(
  vaLink
    .filter(( aLink ) => asIdStmt.has( aLink.sId ))
    .map(( aLink ) => aLink.sPath)
);

module.exports = { fasIdStmtForSpec, fasPathNaming, fasPathLinking };
