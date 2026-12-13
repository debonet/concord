"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sSpecMap = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "spec-map-index.js" ), "utf8"
);
const nStart = sSpecMap.indexOf( "const fvsReasonForAudience = ( aToken ) => {" );
const nEnd = sSpecMap.indexOf( "\n};", nStart ) + 3;
const sFunction = sSpecMap.slice( nStart, nEnd );

const fvsReasonForAudience = () => {
  const aContext = {
    fsOnType: ( sLabel, sType ) => `${sLabel} on a ${sType}`,
    fsReasonForAudienceLabels: ( vsLabel ) => (
      vsLabel.includes( "" ) ? "audience list holds an empty label" : null
    ),
    module: { exports: null }
  };
  vm.runInNewContext(
    sFunction + "\nmodule.exports = fvsReasonForAudience;", aContext
  );
  return aContext.module.exports;
};

// @proves s-johg6m
/* {#ut-nz4r24} */ test( "audience reason maps marker type and delegates label validation", () => {
  const fReasons = fvsReasonForAudience();
  expect( fReasons({ sType: "m", sFor: null })).toEqual( [] );
  expect( fReasons({ sType: "m", sFor: "fixer" })).toEqual([
    "audience list on a m"
  ]);
  expect( fReasons({ sType: "g", sFor: null })).toEqual([
    "guidance with no audience list"
  ]);
  expect( fReasons({ sType: "g", sFor: "fixer,architect" })).toEqual( [] );
  expect( fReasons({ sType: "g", sFor: "fixer,,architect" })).toEqual([
    "audience list holds an empty label"
  ]);
});
