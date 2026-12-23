"use strict";

const { fasHashForTargets } = require(
  "../scripts/query-check-target-hashes.js"
);

// @proves s-4quwlu
/* {#ut-5ueqg7} */ test( "hashes each distinct resolved checked implementation file once", () => {
  const asCalls = [];
  const hasher = {
    aModel: { vaCodeRef: [
      { sKind: "checks", sReason: null, sId: "i-target", sPathCode: "src/a.js", sPath: "src/a.js" },
      { sKind: "checks", sReason: null, sId: "i-target", sPath: "src/a.js" },
      { sKind: "checks", sReason: null, sId: "i-target", sPathCode: "src/b.js" },
      { sKind: "checks", sReason: "stale", sId: "i-target", sPath: "src/stale.js" },
      { sKind: "implements", sReason: null, sId: "i-target", sPath: "src/other.js" },
      { sKind: "checks", sReason: null, sId: "i-other", sPath: "src/unrelated.js" }
    ] },
    fsHashForCheckTarget: ( sPath, sId ) => {
      asCalls.push([ sPath, sId ]);
      return "hash-" + sPath;
    }
  };

  expect( fasHashForTargets({ sId: "i-target" }, hasher )).toEqual({
    "src/a.js": "hash-src/a.js",
    "src/b.js": "hash-src/b.js"
  });
  expect( asCalls ).toEqual([
    [ "src/a.js", "i-target" ], [ "src/b.js", "i-target" ]
  ]);
  expect(() => fasHashForTargets({ sId: "i-target" }, {
    ...hasher,
    fsHashForCheckTarget: () => { throw new Error( "hash failed" ); }
  })).toThrow( "hash failed" );
});
