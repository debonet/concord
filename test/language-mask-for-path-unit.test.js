"use strict";

jest.mock( "../scripts/languages", () => ({
  faReaders: jest.fn(() => new Map([[ "stub", {
    sName: "stub",
    vsExtension: [ ".stub" ],
    fbCanReadPath: ( sPath ) => sPath.endsWith( ".stub" ),
    faSource: jest.fn(( sText, sPath ) => ({
      sMasked: "masked:" + sText + ":" + sPath,
      asnComment: new Set([ 0, 4 ])
    }))
  }]]))
}));

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-6h2vqd
/* {#ut-6l7oj4} */ test( "returns the selected reader mask and comment offsets", () => {
  const { ftMaskForPath } = faCreateLanguageRegistry({});

  expect( ftMaskForPath( "source", "src/a.stub" )).toEqual([
    "masked:source:src/a.stub", new Set([ 0, 4 ])
  ]);
  expect( ftMaskForPath( "unchanged", "src/a.unknown" )).toEqual([
    "unchanged", new Set()
  ]);
});
