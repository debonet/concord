"use strict";

const { faGuidanceReferenceAnalysis } = require(
  "../scripts/guidance-reference-analysis.js"
);
const { faGuidanceReferenceForFile } = require(
  "../scripts/guidance-reference-file.js"
);
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

// @spec modules/module-df1928771e9f36ba/specs/guidance-reference-analysis.md
// @proves s-1q7c5m
/* {#ut-7pvqge} */ test( "file guidance reading dispatches declared source readers and sidecars", () => {
  let fvaFollowsForScript;
  const aLanguage = {
    ftComments: ( aFile ) => {
      const vnLineStart = fvnLineStart( aFile.sText.split( "\n" ));
      const vnLine = [];
      aFile.sText.split( "\n" ).forEach(( sLine, n ) => {
        if( /^\s*\/\//.test( sLine )){
          vnLine.push( vnLineStart[ n ] + sLine.indexOf( "//" ));
        }
      });
      return [ vnLine, [] ];
    },
    fvaFollows: ( aFile ) => fvaFollowsForScript( aFile )
  };
  const aAnalysis = faGuidanceReferenceAnalysis({
    faLanguageForPath: ( sPath ) => sPath.endsWith( ".js" )
      ? aLanguage : null
  });
  fvaFollowsForScript = aAnalysis.fvaFollowsForScript;
  const { fvaFollowsForFile } = aAnalysis;
  const vaTestFile = fvaFollowsForFile({
    sPath: "test/guidance.test.js",
    sText: "// @follows g-abc123@abcdef0\n"
      + "const value = \"// @follows g-hidden@0000000\";\n"
      + "// @follows malformed\n"
  });
  expect( vaTestFile.map(( aRef ) => [ aRef.nLine, aRef.bWell, aRef.sId ]))
    .toEqual([
      [ 1, true, "g-abc123" ],
      [ 3, false, "" ]
    ]);

  const vaSidecar = fvaFollowsForFile({
    sPath: "assets/data.json",
    sPathSidecar: "assets/data.json.concord",
    bSide: true,
    vaOverlayDirective: [
      { sText: "@follows g-def456@123abcd", nSidecarLine: 2, nVirtualLine: 1 },
      { sText: "@follows malformed", nSidecarLine: 4, nVirtualLine: 2 },
      { sText: "@implements s-abc123@1234567", nSidecarLine: 5, nVirtualLine: 3 }
    ]
  });
  expect( vaSidecar.map(( aRef ) => [
    aRef.sPath, aRef.nLine, aRef.bWell, aRef.sId
  ])).toEqual([
    [ "assets/data.json.concord", 2, true, "g-def456" ],
    [ "assets/data.json.concord", 4, false, "" ]
  ]);

  expect( fvaFollowsForFile({
    sPath: "data/unknown.bin", sText: "@follows g-abc123@abcdef0\n"
  })).toEqual([]);
  expect( faGuidanceReferenceForFile()({
    sPath: "data/no-reader.bin", sText: "@follows g-abc123@abcdef0\n"
  })).toEqual([]);
});
