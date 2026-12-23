"use strict";

const fs = require( "fs" );

const faQueryWorklistCommandOperations = ( a ) => {
  const {
    faModelForRecord, fvaRecordReset, fsPageForChecks, fsOwnToolPath,
    fvaCheckWorklist, fvsWorkForText
  } = a;

  // @implements s-hbugc9
  // @implements s-m4jorm
  // @implements s-q7m4bx
  // @implements s-3q9f1m
  // @implements s-bnd075
  // @implements s-b0mknl
  // @implements s-pclybh
  // @implements s-7yybm5
  // #im-d169c4f8
  // @tested-by #it-pffp29
  // @tested-by #it-23hvam
  // @tested-by #ut-scv00h
  // @tested-by #ut-13lrn4
  // @tested-by #ut-95i2un
  const fzWorklist = ( reader, vsArg, fWrite, fWriteErr ) => {
    const sPathWork = vsArg.length === 4 ? vsArg[ 3 ] : null;
    const sTextWork = sPathWork === null ? "" : reader.fsTextAt( sPathWork );
    if( sTextWork === null ){
      fWriteErr( "query: no file at " + sPathWork + "\n" );
      return 1;
    }
    fvaRecordReset( faModelForRecord( reader )).forEach(( aRecord ) => (
      reader.fAppendRecord( aRecord )
    ));
    const aModel = faModelForRecord( reader );
    const vaCheck = fvaCheckWorklist( aModel, fvsWorkForText( sTextWork ));
    reader.fWriteAt( vsArg[ 1 ], fsPageForChecks(
      fs.readFileSync( fsOwnToolPath( "worklist-page.html" ), "utf8" ),
      reader.aConfig.sName,
      vaCheck,
      aModel.aLines.hasher
    ));
    fWrite(
      "Worklist: " + vaCheck.length + " checks written to " + vsArg[ 1 ] + "\n"
    );
    return 0;
  };

  return { fzWorklist };
};

module.exports = { faQueryWorklistCommandOperations };
