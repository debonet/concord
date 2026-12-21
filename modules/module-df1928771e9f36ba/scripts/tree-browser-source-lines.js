"use strict";

// @implements s-b7m4q2
// #im-a3f9fa50
// @tested-by #ut-9j0psp
const fsWithoutGeneratedLeadingLine = ( sSource ) =>
  sSource.replace( /^\n/u, "" );

module.exports = { fsWithoutGeneratedLeadingLine };
