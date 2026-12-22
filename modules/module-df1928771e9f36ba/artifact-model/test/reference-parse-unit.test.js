"use strict";

const { faRefParsed } = require( "../scripts/specification-roots.js" );

// @proves s-v20yz5
// @proves s-wakfil
// @proves s-y462l3
// @proves s-mig035
// @proves s-9b6a12
/* {#ut-vr2ok3} */ test( "reference parsing accepts valid forms and rejects malformed ones", () => {
  expect( faRefParsed( "s-abc123" )).toEqual({
    sRef: "s-abc123", sId: "s-abc123", sStamp: null, sLabel: null, sType: "s"
  });
  expect( faRefParsed( "m-123abc@" + "deadbee" )).toEqual({
    sRef: "m-123abc@deadbee", sId: "m-123abc", sStamp: null,
    sLabel: null, sType: "m"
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
