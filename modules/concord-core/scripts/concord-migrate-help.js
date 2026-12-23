"use strict";

// @implements s-ct2say
// #im-f8c75fa6
// @tested-by #it-w51fx7
// @tested-by #ut-m3ts4a
const fnMigrateHelp = ( vsArg, fWrite ) => {
  if( vsArg[ 0 ] !== "migrate" || vsArg[ 1 ] !== "--help" ){
    return null;
  }
  fWrite(
    "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply] | link-propose ... | "
    + "link-refine ... | test-refine ...]\n"
  );
  return 0;
};

module.exports = { fnMigrateHelp };
