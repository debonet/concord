// @spec modules/module-df1928771e9f36ba/specs/relationship-index.md
"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

// @proves s-7dp3ka
// @proves s-68vt2k
describe( "relationship model provider injection", () => {
  /* {#ut-k8w5hd} */ test(
    "applies specification inclusion and test-proof providers to the model", () => {
    const fvaTestResolved = jest.fn(() => []);
    const faCreateTestProofResolution = jest.fn(() => ({
      fvaTestResolved
    }));
    const aSpecIncluded = { sPath: "specs/included.md", vaMarker: [] };
    const fvaSpecIncluded = jest.fn(() => [ aSpecIncluded ]);

    const aModel = faModel({
      vaSpec: [],
      vaTest: [],
      aProviders: {
        "specification-inclusion-expansion": { fvaSpecIncluded },
        "test-proof-resolution": { faCreateTestProofResolution }
      }
    });

    expect( fvaSpecIncluded ).toHaveBeenCalledWith( [], undefined );
    expect( aModel.vaSpecParsed ).toEqual([ aSpecIncluded ]);
    expect( faCreateTestProofResolution ).toHaveBeenCalledWith({
      faParseTest: expect.any( Function ),
      fTestSourceRelations: expect.any( Function )
    });
    expect( fvaTestResolved ).toHaveBeenCalledTimes( 1 );
    expect( fvaTestResolved ).toHaveBeenCalledWith(
      [], expect.any( Object ), undefined
    );
  });

  // @proves s-68vt2k
  /* {#ut-v2m6za} */ test(
    "uses the registry-bound deferred callback for code references", () => {
    const aModel = faModel({
      vaSpec: [],
      vaTest: [],
      vaCiter: [{
        sPath: "src/example.js",
        sText: "const value = 1; // @implements s-abcdef\n"
      }]
    });

    expect( aModel.vaCodeRef ).toContainEqual(expect.objectContaining({
      sPath: "src/example.js",
      sKind: "implements",
      sTarget: "s-abcdef",
      sReason: "misplaced"
    }));
  });
});
