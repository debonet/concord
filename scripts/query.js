"use strict";

const { fzMain: fzSpecMap } = require( "./spec-map.js" );

const sUsage = (
  "usage: concord query --hash|--sid|--candidates|--root <id> | --supersession <m-id> | --hashes "
  + "| --supersession <m-id> "
  + "| --cross-suite | --probes | --interactive | --guidance [--for <label>] "
  + "| --pass|--fail|--unable <id> [--note <text>] | --reopen <id> "
  + "| --worklist <path> [--work <file>] | --answers <file>\n"
);
// @implements s-lv9sfv@dee2a71
// @tested-by #t-q610zp
const asIdQuery = new Set([ "--hash", "--sid", "--candidates", "--root", "--supersession" ]);
const asListQuery = new Set([
  "--hashes", "--cross-suite", "--probes", "--interactive"
]);
const asVerdict = new Set([ "--pass", "--fail", "--unable", "--reopen" ]);
const asNoteVerdict = new Set([ "--pass", "--fail", "--unable" ]);

// @implements s-p0iqya@b90052d
// @tested-by #t-q610zp
const fbArgsValid = ( vsArg ) => {
  const sFlag = vsArg[ 0 ];
  if( asIdQuery.has( sFlag )){ return vsArg.length === 2;}
  if( asListQuery.has( sFlag )){ return vsArg.length === 1;}
  if( sFlag === "--guidance" ){
    return vsArg.length === 1 || (
      vsArg.length === 3 && vsArg[ 1 ] === "--for" && vsArg[ 2 ] !== ""
    );
  }
  if( asVerdict.has( sFlag )){
    return vsArg.length === 2 || (
      asNoteVerdict.has( sFlag ) && vsArg.length === 4
        && vsArg[ 2 ] === "--note"
    );
  }
  if( sFlag === "--answers" ){ return vsArg.length === 2;}
  if( sFlag === "--worklist" ){
    return vsArg.length === 2 || (
      vsArg.length === 4 && vsArg[ 2 ] === "--work"
    );
  }
  return false;
};

const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  // @implements s-futppm@e53942d
  // @tested-by #t-q610zp
  // @implements s-bj7aw1@111f761
  // @tested-by #t-1r6ms1
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( !fbArgsValid( vsArg )){
    fWriteErr( sUsage );
    return 2;
  }
  return ( aDeps.fzSpecMap || fzSpecMap )( vsArg, sDirRoot, fWrite, fWriteErr );
};

module.exports = { fzMain, fbArgsValid, sUsage };
