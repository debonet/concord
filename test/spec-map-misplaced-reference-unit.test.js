"use strict";

const { faRefMisplacedAt } = require( "../scripts/spec-map-index.js" );

// @proves s-dkjdl0
/* {#ut-cv46k9} */ test( "reads misplaced implementation directives even when malformed", () => {
  const fRead = ( sAfter ) => {
    const sLine = "const value = 1; // " + sAfter;
    const nComment = sLine.indexOf( "//" );
    return faRefMisplacedAt(
      { sPath: "src/a.js" }, [ sLine ], 0, sAfter, nComment
    );
  };

  expect( fRead( "@checks i-abc123@abcdef1" )).toEqual([expect.objectContaining({
    sKind: "checks", sTarget: "i-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
  })]);
  expect( fRead( "@checks malformed" )).toEqual([expect.objectContaining({
    sKind: "checks", sTarget: "", sStamp: "", bWell: false,
    bMisplaced: true
  })]);
  expect( fRead( "@implements s-abc123@abcdef1" )).toEqual([expect.objectContaining({
    sKind: "implements", sTarget: "s-abc123", sStamp: "abcdef1",
    bWell: false, bMisplaced: true
  })]);
  expect( fRead( "@tested-by #ut-abc123" )).toEqual([expect.objectContaining({
    sKind: "tested-by", sTarget: "#ut-abc123", bWell: false,
    bMisplaced: true
  })]);
});
