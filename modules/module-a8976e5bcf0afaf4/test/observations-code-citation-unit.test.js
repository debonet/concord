"use strict";

const { fvaCitation } = require(
  "../scripts/observations.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);

const sCode = [
  "// [o-valid1]",
  "const sLiteral = \"[o-literal]\";",
  "const sPartial = \"[o-incomplete\";",
  ""
].join( "\n" );

const aKit = {
  fvsClassForFile: ( sPath, sText ) => {
    const vsClass = Array( sText.length ).fill( "literal" );
    let nStart = 0;
    sText.split( "\n" ).forEach(( sLine ) => {
      if( sLine.trimStart().startsWith( "//" )){
        for( let n = nStart; n < nStart + sLine.length; n++ ){
          vsClass[ n ] = "m";
        }
      }
      nStart += sLine.length + 1;
    });
    return vsClass;
  },
  fvnLineStart,
  fnLineAt
};

const faInput = () => ({
  vaSpec: [],
  vaRules: [],
  sPathObs: "observations.md",
  sTextObs: null,
  vaCode: [{ sPath: "src/app.js", sText: sCode }]
});

// @proves s-535340
/* {#ut-apjg86} */ test( "code citations must be inside comments, not literals", () => {
  const vaCitation = fvaCitation( faInput(), aKit );
  expect( vaCitation.map(( aCitation ) => [
    aCitation.sPath, aCitation.nLine, aCitation.sId
  ])).toEqual([[ "src/app.js", 1, "o-valid1" ]]);

  const aBoundaryKit = {
    ...aKit,
    fvsClassForFile: ( sPath, sText ) => {
      const vsClass = aKit.fvsClassForFile( sPath, sText );
      const nCitationEnd = sText.indexOf( "[o-valid1]" )
        + "[o-valid1]".length - 1;
      vsClass[ nCitationEnd ] = "literal";
      return vsClass;
    }
  };
  expect( fvaCitation( faInput(), aBoundaryKit )).toEqual([]);
});
