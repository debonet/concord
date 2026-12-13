"use strict";

const { faTargetForRef } = require( "../scripts/spec-map-index.js" );

// @proves s-je03s2
// @proves s-6or7az
// @proves s-3b2fc6
// @proves s-9b6a12
// @proves s-bdf164
// @proves s-4f3e10
/* {#ut-cjm5ug} */ test( "resolves only unique statement and motive roots", () => {
  const aStatement = { sId: "s-target", sType: "s" };
  const aMotive = { sId: "m-reason", sType: "m" };
  const aDefinition = { sId: "d-term", sType: "d" };
  const aOtherStatement = { sId: "s-target", sType: "s" };
  const aCtx = {
    avaMarkerForId: new Map([
      [ "s-target", [ aStatement ] ],
      [ "m-reason", [ aMotive ] ],
      [ "d-term", [ aDefinition ] ],
      [ "s-duplicate", [ aStatement, aOtherStatement ] ]
    ]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map([
      [ "specs/a.md\ns-rule", [ aStatement ] ],
      [ "specs/a.md\ns-duplicate", [ aStatement, aOtherStatement ] ]
    ])
  };
  const aCurrent = { sPath: "specs/a.md", sId: "s-current" };

  expect( faTargetForRef(
    { sId: "s-target", sType: "s" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: aStatement, sReason: null });
  expect( faTargetForRef(
    { sId: "m-reason", sType: "m" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: aMotive, sReason: null });
  expect( faTargetForRef(
    { sId: "s-missing", sType: "s" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: null, sReason: "names an id marked nowhere" });
  expect( faTargetForRef(
    { sId: "s-duplicate", sType: "s" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: null, sReason: "names an id marked twice" });
  expect( faTargetForRef(
    { sId: "d-term", sType: "d" }, aCurrent, aCtx
  )).toMatchObject({
    aTarget: null,
    sReason: "names a line of type definition (d)"
  });
  expect( faTargetForRef(
    { sId: null, sType: "s", sLabel: "rule" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: aStatement, sReason: null });
  expect( faTargetForRef(
    { sId: null, sType: "s", sLabel: "missing" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: null, sReason: "names a label marked nowhere" });
  expect( faTargetForRef(
    { sId: null, sType: "s", sLabel: "duplicate" }, aCurrent, aCtx
  )).toMatchObject({ aTarget: null, sReason: "names a label marked twice" });

  jest.useFakeTimers().setSystemTime( new Date( "2027-03-11T23:59:59Z" ));
  try{
    expect( faTargetForRef({
      sId: "s-target", sType: "s", sStamp: "stale00"
    }, aCurrent, aCtx )).toMatchObject({ aTarget: aStatement, sReason: null });

    expect( faTargetForRef({
      sId: "m-reason", sType: "m", sStamp: "hash000"
    }, aCurrent, aCtx )).toMatchObject({ aTarget: aMotive, sReason: null });

    jest.setSystemTime( new Date( "2027-03-12T00:00:00Z" ));
    expect( faTargetForRef({
      sId: "s-target", sType: "s", sStamp: "stale00"
    }, aCurrent, aCtx )).toMatchObject({
      aTarget: null,
      sReason: "hash-qualified specification reference is no longer supported"
    });
  }
  finally{
    jest.useRealTimers();
  }
});
