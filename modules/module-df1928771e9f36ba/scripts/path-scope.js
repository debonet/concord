"use strict";

// @implements s-4a03d8
// @tested-by #it-0q7z9j
// @tested-by #ut-7ez34r
// #im-2086ea41
const fbInScope = ( asPathScope, aEntry ) => (
  asPathScope === null || asPathScope.has( aEntry.sPath )
);

module.exports = { fbInScope };
