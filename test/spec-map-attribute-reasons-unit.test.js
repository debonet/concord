"use strict";

const { fvsReasonForAttr } = require( "../scripts/spec-map-index.js" );

const faToken = ( aOverride = {} ) => ({
  sType: "s",
  sIdPart: "s-abcdef",
  sParts: null,
  sSurface: null,
  bProbe: false,
  bNotImplemented: false,
  sVia: null,
  bViaEarly: false,
  sTargets: null,
  sFor: null,
  sSupersededBy: null,
  bClosed: true,
  ...aOverride
});

// @proves s-4qpk97
// @proves s-6dpng1
// @proves s-7llevg
// @proves s-johg6m
// @proves s-ni7ark
// @proves s-xo5d9n
/* {#ut-7k5axf} */ test( "aggregates marker attribute validation reasons", () => {
  expect( fvsReasonForAttr( faToken(), 1 )).toEqual( [] );
  expect( fvsReasonForAttr( faToken({ sParts: "terminal,web" }), 1 )).toEqual([
    "part list: --split-parts splits it into derived statements"
  ]);
  expect( fvsReasonForAttr( faToken({ sType: "g", sFor: "fixer", bProbe: true }), 1 )).toEqual([
    "probe flag on a line of type guidance (g)"
  ]);
  expect(fvsReasonForAttr(faToken({
    sType:"p", sTargets:"specs/a.md", bNotImplemented:true
  }),1)).toEqual([
    "not-yet-implemented flag on a line of type pointer (p)"
  ]);
  expect(fvsReasonForAttr(faToken({ bNotImplemented:true, sIdPart:"s-?" }),1)).toEqual([
    "not-yet-implemented flag on a placeholder"
  ]);
  expect(fvsReasonForAttr(faToken({ sType:"g" }),1)).toEqual([
    "guidance with no audience list"
  ]);
  expect(fvsReasonForAttr(faToken({ sType:"g", sFor:"" }),1)).toEqual([
    "audience list holds an empty label"
  ]);
  expect(fvsReasonForAttr(faToken({ sType:"g", sFor:"bad_label" }),1)).toEqual([
    "audience list holds a label in another form"
  ]);
  expect(fvsReasonForAttr(faToken({ sType:"g", sFor:"fixer,fixer" }),1)).toEqual([
    "audience list names a label twice"
  ]);
  expect(fvsReasonForAttr(faToken({ sFor:"fixer" }),1)).toEqual([
    "audience list on a line of type statement (s)"
  ]);
  expect(fvsReasonForAttr(faToken({ sSurface:"web" }),0)).toEqual([
    "surface flag on a statement with no inclusion"
  ]);
  expect(fvsReasonForAttr(faToken({ sVia:"other", sType:"g", sFor:"fixer" }),1)).toEqual([
    "via= value other is not prompt"
  ]);
  expect(fvsReasonForAttr(faToken({ sSupersededBy:"bad-id", sType:"m" }),1)).toEqual([
    "superseded-by must name a complete motive id"
  ]);
});
