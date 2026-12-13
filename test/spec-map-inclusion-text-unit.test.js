"use strict";

const { fvaInclusionForText } = require( "../scripts/spec-map-index.js" );

const aCtx = {
  sPath: "specs/example.md",
  vnLineStart: [ 0, 20, 50, 90 ]
};

const faBlock = ( sText ) => ({
  sText,
  vaSeg: [{ nLine: 1, nCol: 3, nStart: 0 }]
});

// @proves s-ixasv4
// @proves s-8ej89k
/* {#ut-kqt3xa} */ test( "reads inclusions from statement text outside code spans", () => {
  const sText = "Rule {s-abc123} and `{m-def456}` then {s-bad}";
  const vaInclusion = fvaInclusionForText(
    aCtx, faBlock( sText ), 0, sText.length
  );

  expect( vaInclusion.map(( a ) => a.sWritten )).toEqual([
    "{s-abc123}", "{s-bad}"
  ]);
  expect( vaInclusion[ 0 ]).toMatchObject({
    aRef: { sRef: "s-abc123", sId: "s-abc123", sType: "s" },
    sPath: "specs/example.md",
    nLine: 2,
    nRel: 5
  });
  expect( vaInclusion[ 1 ]).toMatchObject({ aRef: null });
});

// @proves s-ixasv4
// @proves s-8ej89k
// @proves s-yallh6
/* {#ut-58xsx6} */ test( "honors the statement-text interval when selecting inclusions", () => {
  const sText = "Before {s-abc123} after {m-def456}";
  const vaInclusion = fvaInclusionForText(
    aCtx, faBlock( sText ), 18, sText.length
  );

  expect( vaInclusion.map(( a ) => a.sWritten )).toEqual([ "{m-def456}" ]);
});
