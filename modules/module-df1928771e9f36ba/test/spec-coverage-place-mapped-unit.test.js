"use strict";

const path = require( "path" );
const { SourceMapConsumer, SourceMapGenerator } = require( "source-map" );
const { ftPlaceMapped } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-u50lci
// @proves s-azai1i
/* {#ut-kys5t2} */ test( "ftPlaceMapped attributes only mapped in-scope source lines", () => {
  const sDirRoot = path.join( __dirname, "../../.." );
  const sPathAbs = path.join( sDirRoot, "dist", "bundle.js" );
  const aPos = { line: 4, column: 9 };
  const consumer = {
    originalPositionFor: jest.fn(() => ({
      source: "../modules/module-df1928771e9f36ba/scripts/original.js",
      line: 17
    }))
  };

  const aMapped = ftPlaceMapped({
    sDirRoot, sPathAbs, aPos, consumer, index: null
  });

  expect( consumer.originalPositionFor ).toHaveBeenCalledWith({
    line: 4, column: 9
  });
  expect( aMapped ).toEqual([ "modules/module-df1928771e9f36ba/scripts/original.js", 17 ]);
  const generator = new SourceMapGenerator({ file: "bundle.js" });
  generator.addMapping({
    generated: { line: 4, column: 9 },
    original: { line: 17, column: 0 },
    source: "../modules/module-df1928771e9f36ba/scripts/original.js"
  });
  const aMappedFromDifferentColumn = ftPlaceMapped({
    sDirRoot, sPathAbs, aPos,
    consumer: new SourceMapConsumer( generator.toJSON() ),
    index: null
  });
  expect( aMappedFromDifferentColumn ).toEqual([ "modules/module-df1928771e9f36ba/scripts/original.js", 17 ]);
  expect( ftPlaceMapped({
    sDirRoot, sPathAbs, aPos,
    consumer: { originalPositionFor: () => ({ source: null, line: null }) },
    index: null
  })).toBeNull();
  expect( ftPlaceMapped({
    sDirRoot, sPathAbs, aPos,
    consumer: {
      originalPositionFor: () => ({
        source: "../../outside.js",
        line: 17
      })
    },
    index: null
  })).toBeNull();
  expect( ftPlaceMapped({
    sDirRoot, sPathAbs, aPos, consumer,
    index: { faSource: () => ({ anLine: new Set([ 18 ]) }) }
  })).toBeNull();
});
