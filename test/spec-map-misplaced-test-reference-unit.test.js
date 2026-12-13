"use strict";

const {
  faSourceForText,
  fvaRefMisplacedForComment
} = require( "../scripts/spec-map-index.js" );

// @proves s-sy7274
/* {#ut-14lmdf} */ test( "reports misplaced tested-by and checks directives with their parsed targets", () => {
  const fsMisplaced = ( sText ) => {
    const aSource = faSourceForText( sText, "test/fixture.test.js" );
    const vnComment = Array.from( aSource.asnComment );
    return vnComment.flatMap(( nComment ) => (
      fvaRefMisplacedForComment( aSource, nComment )
    ));
  };

  expect( fsMisplaced( "// @tested-by test/other.test.js\n" )).toEqual([{
    sPath: "test/fixture.test.js",
    nLine: 1,
    sKind: "tested-by",
    sTarget: "test/other.test.js",
    sStamp: "",
    bWell: false,
    sText: "// @tested-by test/other.test.js",
    sReason: "misplaced",
    sId: null,
    bTest: true,
    sNameCall: null
  }]);

  expect( fsMisplaced( "// @checks i-abc123@1234567\n" )).toEqual([{
    sPath: "test/fixture.test.js",
    nLine: 1,
    sKind: "checks",
    sTarget: "i-abc123",
    sStamp: "1234567",
    bWell: false,
    sText: "// @checks i-abc123@1234567",
    sReason: "misplaced",
    sId: null,
    bTest: true,
    sNameCall: null
  }]);

  expect( fsMisplaced( "// ordinary test comment\n" )).toEqual([]);
});
