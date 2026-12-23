"use strict";

const { faTreeData } = require( "../scripts/tree.js" );

// @proves s-ykfg0k
/* {#ut-8ur1le} */ test( "tree data preserves the accepted module's saved name", () => {
  const aData = faTreeData({
    vaMarker: [],
    vaSpecParsed: [],
    vaTestParsed: [],
    vaCode: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    aLines: {}
  }, {
    aModules: {
      modules: [{
        id: "module-0123456789abcdef",
        name: "Saved Core",
        files: []
      }],
      unassigned_specification_ids: []
    }
  });

  expect( aData.vaModule ).toEqual([expect.objectContaining({
    id: "module-0123456789abcdef",
    name: "Saved Core"
  })]);
});
