"use strict";

const faQueryArchOperations = ( a ) => {
  const { faModel, fsSectionArch, faRoots } = a;

  // @implements s-8wn2ou
  // #im-db5164fe
  // @tested-by #it-nsyabp
  // @tested-by #ut-9f1dyn
  const fzArch = ( reader, fWrite ) => {
    const aModel = faModel({
      vaSpec: reader.fvaSpec(),
      vaTest: [],
      aParseCache: reader.aParseCache
    });
    fWrite( fsSectionArch( faRoots( aModel, new Set()).vaArch ) + "\n" );
    return 0;
  };

  return { fzArch };
};

module.exports = { faQueryArchOperations };
