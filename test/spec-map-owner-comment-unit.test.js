// @spec specs/concord-process.md
// @spec specs/spec-map.md
"use strict";

const {
  faOwnerForComment, faSourceForText, fvaCallForSource
} = require( "../scripts/spec-map-index.js" );

const faOwnerAt = ( sText, sPath, nLine ) => {
  const aSource = faSourceForText( sText, sPath, true );
  const nStart = aSource.vnLineStart[ nLine ];
  const nComment = Array.from( aSource.asnComment ).find(( nAt ) => (
    nAt >= nStart && nAt < ( aSource.vnLineStart[ nLine + 1 ] || Infinity )
  ));
  return faOwnerForComment(
    aSource, fvaCallForSource( aSource ), aSource.aHeader, nComment
  );
};

// @proves s-5un01z
// @proves s-8tx2ob
// @proves s-98jxk4
// @proves s-bnkk62
/* {#ut-dt6qjd} */ test( "owner parser reads language comments and classifies file, block, and misplaced owners", () => {
  const aFile = faOwnerAt(
    "// @spec specs/file.md\n'use strict';\ntest(\"works\", () => {});\n",
    "test/owner.test.js", 0
  );
  expect( aFile ).toMatchObject({
    nLine: 1, sPathOwner: "specs/file.md", sPlace: "file", aCall: null
  });

  const aBlock = faOwnerAt(
    "'use strict';\ndescribe(\"outer\", () => {\n"
      + "  // @spec specs/module.md\n"
      + "  describe(\"inner\", () => { test(\"works\", () => {}); });\n"
      + "});\n",
    "test/owner.test.js", 2
  );
  expect( aBlock ).toMatchObject({
    nLine: 3, sPathOwner: "specs/module.md", sPlace: "block",
    aCall: { sKind: "describe" }
  });

  const aRustBlock = faOwnerAt(
    "fn prior() {}\n// @spec specs/rust.md\n#[test]\nfn works() {}\n",
    "test/owner.test.rs", 1
  );
  expect( aRustBlock ).toMatchObject({
    nLine: 2, sPathOwner: "specs/rust.md", sPlace: "block",
    aCall: { sKind: "test" }
  });

  expect( faOwnerAt(
    "'use strict';\n// @spec specs/misplaced.md\nconst between = true;\n",
    "test/owner.test.js", 1
  )).toMatchObject({
    sPathOwner: "specs/misplaced.md", sPlace: "misplaced", aCall: null
  });

  expect( faOwnerAt(
    "// @spec docs/not-markdown\n'use strict';\n",
    "test/owner.test.js", 0
  )).toMatchObject({ sPathOwner: null, sPlace: "file" });
});
