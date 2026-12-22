"use strict";

const sLegacySpecificationLinkHashThrough = "2027-03-11";

// @implements s-33c561
// @implements s-c0f8db
// @implements s-48b70d
// @implements s-7f2d80
// @tested-by #ut-9m5d3a
// #im-5d18481d
const fbLegacySpecificationLinkHashes = (
  sDate = new Date().toISOString().slice( 0, 10 )
) => sDate <= sLegacySpecificationLinkHashThrough;

module.exports = { fbLegacySpecificationLinkHashes };
