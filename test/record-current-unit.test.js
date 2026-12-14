"use strict";

const { fbRecordCurrent } = require( "../scripts/human-check-analysis.js" );

const sId = "i-check1";
const sPath = "src/checked.js";
const sCheckHash = "check-current";
const sCodeHash = "code-current";

const faRecord = ( aOverrides = {} ) => ({
  sHash: sCheckHash,
  asHashForTarget: { [ sPath ]: sCodeHash },
  ...aOverrides
});

const faMarker = ( aOverrides = {} ) => ({
  sId,
  sHash: sCheckHash,
  ...aOverrides
});

const faHasher = ({ vaCodeRef, fHash } = {}) => ({
  aModel: {
    vaCodeRef: vaCodeRef || [{
      sKind: "checks", sReason: null, sId, sPath, sPathCode: sPath
    }]
  },
  fsHashForCheckTarget: fHash || (() => sCodeHash)
});

// @proves s-oy6kxo
// @proves s-tclcd8
// @proves s-ipidyd
/* {#ut-97grrw} */ test( "requires current instruction and every linked target hash", () => {
  expect( fbRecordCurrent( faRecord(), faMarker(), faHasher())).toBe( true );
  expect( fbRecordCurrent(
    faRecord(), faMarker({ sHash: "new-check-hash" }), faHasher()
  )).toBe( false );
  expect( fbRecordCurrent(
    faRecord(), faMarker(), faHasher({ fHash: () => "changed-code" })
  )).toBe( false );
  expect( fbRecordCurrent(
    faRecord(), faMarker(), faHasher({ fHash: () => null })
  )).toBe( false );
  expect( fbRecordCurrent(
    faRecord({ asHashForTarget: {} }), faMarker(), faHasher()
  )).toBe( false );
  expect( fbRecordCurrent(
    faRecord({ asHashForTarget: { [ sPath ]: sCodeHash, "src/extra.js": "x" } }),
    faMarker(), faHasher()
  )).toBe( false );
});
