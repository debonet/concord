"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fPreserveLeftSelectionPosition = ( aOptions ) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

// @proves s-46e2n8
/* {#ut-5ho5kh} */ test( "left selection preserves its top for tag, group and file targets", () => {
  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( sFunction ).toMatch( /const fPreserveLeftSelectionPosition/ );

  const fRun = ({ sTag = null, sGroup = null, eTag = null, eGroup = null,
    eFile = null, nScrollTop = 500, nTargetTop = 700, nAnchor = 450 }) => {
    const eFileTree = {
      querySelectorAll( sSelector ){
        return sSelector === "[data-tag-key]" ? [ eTag ] : [ eGroup ];
      },
      querySelector(){ return eFile; }
    };
    const aContext = {
      Number, Array, module: { exports: null },
      sSelectedTagKey: sTag,
      sSelectedNavigationGroupKey: sGroup,
      eFileTree,
      eLeftPane: { scrollTop: nScrollTop }
    };
    fRunBrowserSnippet( sFunction + "\nmodule.exports = fPreserveLeftSelectionPosition;",
      aContext
    );
    aContext.module.exports({ nLeftViewportTop: nAnchor });
    return aContext.eLeftPane.scrollTop;
  };
  const eTag = { dataset: { tagKey: "tag-1" },
    getBoundingClientRect: () => ({ top: 700 }) };
  const eGroup = { dataset: { navigationGroup: "function:work" },
    getBoundingClientRect: () => ({ top: 700 }) };
  const eFile = { getBoundingClientRect: () => ({ top: 700 }) };

  expect( fRun({ sTag: "tag-1", eTag })).toBe( 750 );
  expect( fRun({ sGroup: "function:work", eGroup })).toBe( 750 );
  expect( fRun({ eFile })).toBe( 750 );
  expect( fRun({ sTag: "removed-tag", eTag })).toBe( 500 );
  expect( fRun({ sGroup: "removed-group", eGroup })).toBe( 500 );
  expect( fRun({
    eFile: { getBoundingClientRect: () => ({ top: 20 }) },
    nScrollTop: 10, nAnchor: 100
  })).toBe( 0 );
  expect( fRun({ eFile: null })).toBe( 500 );
  expect( fRun({ eFile, nAnchor: NaN })).toBe( 500 );
});
