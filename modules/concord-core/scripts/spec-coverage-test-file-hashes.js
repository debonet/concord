"use strict";

const { fsSha1 } = require( "./spec-coverage-collect.js" );

// @implements s-2bk6kc
// #im-b855e0cf
// @tested-by #it-0azpqq
// @tested-by #ut-owskqz
const faTestFileHashes = ( avsTextForTestFile ) => (
  avsTextForTestFile === undefined
    ? undefined
    : Object.fromEntries( Array.from( avsTextForTestFile.entries())
      .sort(([ sA ], [ sB ]) => sA.localeCompare( sB ))
      .map(([ sPath, sText ]) => [ sPath, { sHash: fsSha1( sText )} ]))
);

module.exports = { faTestFileHashes };
