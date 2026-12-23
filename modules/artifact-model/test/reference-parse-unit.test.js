"use strict";

const { faRefParsed } = require( "../scripts/artifact-reference-syntax.js" );

// @proves s-v20yz5
// @proves s-wakfil
// @proves s-y462l3
// @proves s-mig035
// @proves s-88fcif
// @proves s-33c561
// @proves s-9b6a12
/* {#ut-vr2ok3} */ test( "reference parsing accepts valid forms and rejects malformed ones", () => {
  expect( faRefParsed( "s-abc123" )).toEqual({
    sRef: "s-abc123", sId: "s-abc123", sStamp: null, sLabel: null, sType: "s"
  });
  expect( faRefParsed( "m-123abc@" + "deadbee" )).toEqual({
    sRef: "m-123abc@deadbee", sId: "m-123abc", sStamp: null,
    sLabel: null, sType: "m"
  });
  expect( faRefParsed( "g-123abc@" + "deadbee" )).toMatchObject({
    sId: "g-123abc", sStamp: "deadbee", sType: "g"
  });
  expect( faRefParsed( "s-?rule1" )).toEqual({
    sRef: "s-?rule1", sId: null, sStamp: null, sLabel: "rule1", sType: "s"
  });
  expect( faRefParsed( "m-?why2" )).toEqual({
    sRef: "m-?why2", sId: null, sStamp: null, sLabel: "why2", sType: "m"
  });
  expect( faRefParsed( "g-?guide" )).toEqual({
    sRef: "g-?guide", sId: null, sStamp: null, sLabel: "guide", sType: "g"
  });
  [
    "s-abc12", "s-ABC123", "s-abc123@deadbe", "s-abc123@deadbee0",
    "s-abc123@DEADBEE", "s-?", "s-?Upper", "s-?has-hyphen", " s-abc123"
  ].forEach(( sRef ) => expect( faRefParsed( sRef )).toBeNull());
});

// @proves s-9q4j2v
/* {#ut-hc7q2d} */ test( "root references parse ids, stamps, labels and invalid forms", () => {
  expect( faRefParsed( "s-abcdef@1234567" )).toMatchObject({
    sId: "s-abcdef", sStamp: "1234567", sType: "s", sLabel: null
  });
  expect( faRefParsed( "s-?heading" )).toMatchObject({
    sId: null, sStamp: null, sType: "s", sLabel: "heading"
  });
  expect( faRefParsed( "not a reference" )).toBeNull();
});
