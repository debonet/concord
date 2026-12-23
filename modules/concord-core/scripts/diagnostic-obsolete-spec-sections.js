"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

const faDiagnosticObsoleteSpecSections = () => {
  // @implements s-bnd045
  // #im-c935736f
  // @tested-by #it-casgad
  // @tested-by #ut-gv2aw9
  const fsLineForObsoleteSpec = ( aEntry ) => (
    fsPlace( aEntry ) + "  " + aEntry.sId
    + "  derives from superseded motive(s) "
    + aEntry.vaSupersededMotive.join( ", " )
  );

  return { fsLineForObsoleteSpec };
};

module.exports = { faDiagnosticObsoleteSpecSections };
