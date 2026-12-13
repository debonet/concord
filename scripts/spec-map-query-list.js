"use strict";

const faQueryListOperations = ( a, fzHashes ) => {
  const { afsListForFlag, faModelForReader } = a;

  // @implements s-31cdr2
  // @implements s-m4hujx
  // @implements s-8xfzz3
  // @implements s-rypq7c
  // @implements s-khy3o7
  // @implements s-zybg31
  // @implements s-b21zr4
  // #im-be62a454
  // @tested-by #it-fni8s5
  // @tested-by #it-rf1p53
  // @tested-by #ut-qm393i
  // @tested-by #ut-iuqpru
  const fzList = ( reader, vsArg, fWrite ) => {
    if( vsArg[ 0 ] === "--hashes" ){ return fzHashes( reader, fWrite );}
    fWrite( afsListForFlag[ vsArg[ 0 ]](
      faModelForReader( reader, true ), vsArg, reader.aConfig
    ));
    return 0;
  };

  return { fzList };
};

module.exports = { faQueryListOperations };
