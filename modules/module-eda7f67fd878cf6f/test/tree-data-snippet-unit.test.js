"use strict";

const assert = require( "assert" );
const { faTreeData } = require( "../scripts/tree.js" );

// @proves s-3xlcr2
/* {#ut-0jbrv1} */ test( "tree data keeps full tag lines and excludes the next tag group", () => {
  const sPath = "intent/snippet-example.md";
  const sText = [
    "> {#m-aaaaaa}Human intent on the tag line",
    "> continuation belongs to the first motive",
    "> {#m-bbbbbb}Next motive",
    "> continuation belongs to the next motive",
    ""
  ].join( "\n" );
  const faMarker = ( sId, nLine, sTextIncluded ) => {
    const sToken = `{#${sId}}`;
    return {
      sType: "m", sId, sPath, nLine,
      nOffset: sText.indexOf( sToken ), sToken,
      sTextRaw: sTextIncluded, sTextIncluded,
      nBlock: 1, bMalformed: false
    };
  };
  const aFirst = faMarker( "m-aaaaaa", 1, "Human intent on the tag line" );
  const aSecond = faMarker( "m-bbbbbb", 3, "Next motive" );
  const aModel = {
    vaMarker: [ aFirst, aSecond ],
    vaSpecParsed: [{ sPath, sText, vaMarker: [ aFirst, aSecond ] }],
    vaTestParsed: [], vaCode: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    aLines: {}
  };
  const aData = faTreeData( aModel, { aModuleReport: {
    modules: [], unassigned_specification_ids: [], recommendations: []
  }});
  const aSource = aData.vaSource.find(( aEntry ) => aEntry.sPath === sPath );
  const aFirstTag = aSource.vaTag.find(( aTag ) => (
    aTag.sNodeId === "m:m-aaaaaa"
  ));
  const aSecondTag = aSource.vaTag.find(( aTag ) => (
    aTag.sNodeId === "m:m-bbbbbb"
  ));

  assert.strictEqual( aFirstTag.sSnippetText,
    "> Human intent on the tag line\n> continuation belongs to the first motive" );
  assert.strictEqual( aSecondTag.sSnippetText,
    "> Next motive\n> continuation belongs to the next motive" );
  assert.ok( aFirstTag.nSnippetEnd <= aSecondTag.nStart );
});
