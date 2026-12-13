"use strict";

const aIndex = require( "./spec-map-index.js" );
const { faContextModel } = aIndex;
const { faReportComposition } = require(
  "./spec-map-report-composition.js"
);
const { faQueryOperations } = require( "./spec-map-query.js" );
const aReport = faReportComposition();
const { fzQuery, fzList, fzArch, fzRecord, fzAnswers, fzWorklist } =
  faQueryOperations({ ...aIndex, ...aReport });

const sUsage = "usage: concord query --hash|--sid|--candidates|--root <id> "
  + "| --supersession <m-id> | --hashes | --cross-suite | --probes "
  + "| --interactive | --guidance [--for <label>] "
  + "| --pass|--fail|--unable <id> [--note <text>] | --reopen <id> "
  + "| --worklist <path> [--work <file>] | --answers <file>\n";
const asQuery = new Set([
  "--hash", "--sid", "--candidates", "--root", "--supersession"
]);
const asList = new Set([
  "--hashes", "--cross-suite", "--probes", "--interactive", "--guidance"
]);
const asVerdict = new Set([ "--pass", "--fail", "--unable", "--reopen" ]);
const asNoteVerdict = new Set([ "--pass", "--fail", "--unable" ]);

// @implements s-ti48q4
// @implements s-zge4f6
// @tested-by #ut-7whwg4
// @tested-by #ut-7mepeo
// #im-551f99e7
const fbArgsValid = ( vsArg ) => {
  const sFlag = vsArg[ 0 ];
  if( asQuery.has( sFlag )){
    return vsArg.length === 2 && vsArg[ 1 ] !== "";
  }
  if( asList.has( sFlag )){
    return sFlag === "--guidance"
      ? vsArg.length === 1 || (
        vsArg.length === 3 && vsArg[ 1 ] === "--for" && vsArg[ 2 ] !== ""
      )
      : vsArg.length === 1;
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

// @implements s-ti48q4
// @implements s-hbugc9
// @implements s-9xh4or
// @implements s-yajaf7
// @implements s-bj7aw1
// @implements s-mv1cre
// @implements s-jrmhcf
// @implements s-7qhptx
// @implements s-futppm
// @implements s-hd60nn
// @implements s-zge4f6
// @tested-by #ut-du92jf
// @tested-by #ut-q610zp
// @tested-by #ut-1r6ms1
// @tested-by #ut-i3xvmr
// @tested-by #ut-lwcf6b
// @tested-by #ut-72i9qk
// @tested-by #ut-qv9m2a
// #im-1e7e92f2
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( !fbArgsValid( vsArg )){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "query: " + aContext.sProblem + "\n" );
    return 2;
  }
  const { reader } = aContext;
  const sFlag = vsArg[ 0 ];
  if( asVerdict.has( sFlag )){
    return ( aDeps.fzRecord || fzRecord )( reader, vsArg, fWriteErr || fWrite );
  }
  if( sFlag === "--answers" ){
    return ( aDeps.fzAnswers || fzAnswers )(
      reader, vsArg[ 1 ], fWrite, fWriteErr || fWrite
    );
  }
  if( sFlag === "--worklist" ){
    return ( aDeps.fzWorklist || fzWorklist )(
      reader, vsArg, fWrite, fWriteErr || fWrite
    );
  }
  if( asList.has( sFlag )){
    return ( aDeps.fzList || fzList )( reader, vsArg, fWrite );
  }
  if( sFlag === "--root" && vsArg[ 1 ] === "arch" ){
    return ( aDeps.fzArch || fzArch )( reader, fWrite );
  }
  return ( aDeps.fzQuery || fzQuery )(
    reader, vsArg, fWrite, fWriteErr || fWrite
  );
};

module.exports = { fzMain, fbArgsValid, sUsage };
