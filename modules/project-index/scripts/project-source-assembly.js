"use strict";

// @implements s-3a72d9
// @tested-by #ut-hv6r2j
// #im-48b317d3
const faInputForReader = ( reader, vaSpec ) => ({
  sDirRoot: reader.sDirRoot,
  vaSpec,
  vaTest: reader.fvaTest(),
  ...reader.faFilesRead(),
  vaRecord: reader.fvaRecord(),
  fbExists: ( sPath ) => reader.fbExists( sPath ),
  aFiles: reader,
  aObsInput: reader.faObservationInput(),
  aParseCache: reader.aParseCache
});

// @implements s-bw1k3y
// @implements s-6f3t1q
// @tested-by #ut-pfxh6x
// #im-45c6c8d3
const faModelForReader = ( reader, bTest ) => {
  const { faModel } = require( "./relationship-index.js" );
  return faModel({
    ...faInputForReader( reader, reader.fvaSpec()),
    vaTest: bTest ? reader.fvaTest() : []
  });
};

module.exports = { faInputForReader, faModelForReader };
