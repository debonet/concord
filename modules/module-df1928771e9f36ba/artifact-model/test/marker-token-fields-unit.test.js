"use strict";

const { faTokenAt } = require( "../scripts/artifact-reference-syntax.js" );

// @spec specs/artifact-markers.md
// @proves s-6dpng1
// @proves s-7h4j0s
// @proves s-8yzzoh
// @proves s-k4mfcb
// @proves s-l2muht
// @proves s-s0x8ie
// @proves s-ptc52y
// @proves s-vwf1wr
// @proves s-w2zn7d
// @proves s-3da8c1
// @proves s-x7m9qd
/* {#ut-yoskjq} */ test( "marker token reading extracts type-specific metadata", () => {
  const sStatement = "{#s-abc123 <arch,s-def456 surface=browser probe "
    + "not-yet-implemented}";
  expect( faTokenAt( sStatement, 0 )).toMatchObject({
    sToken: sStatement,
    sIdPart: "s-abc123",
    sType: "s",
    sList: "arch,s-def456",
    sTargets: null,
    sSurface: "browser",
    sFor: null,
    sVia: null,
    bProbe: true,
    bNotImplemented: true,
    bClosed: true,
    bWell: true,
    sBody: "abc123",
    sLabel: null
  });

  const sPointer = "{#p-abc123 >specs/build.md#target,s-def456}";
  expect( faTokenAt( sPointer, 0 )).toMatchObject({
    sType: "p",
    sTargets: "specs/build.md#target,s-def456",
    bWell: true
  });

  const sPartList = "{#s-abc123 parts=terminal,web}";
  expect( faTokenAt( sPartList, 0 )).toMatchObject({
    sToken: sPartList,
    sParts: "terminal,web",
    bWell: true
  });

  const sGuidance = "{#g-abc123 <arch for=architect,fixer via=prompt}";
  expect( faTokenAt( sGuidance, 0 )).toMatchObject({
    sType: "g",
    sList: "arch",
    sFor: "architect,fixer",
    sVia: "prompt",
    bViaEarly: false,
    bWell: true
  });

  expect( faTokenAt( "{#x-abc123}", 0 )).toMatchObject({
    sType: "x",
    bWell: false
  });
});
