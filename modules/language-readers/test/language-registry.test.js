"use strict";

// @spec specs/concord-process.md
// @proves s-65x8qd
/* {#ut-z2yli4} */ test( "language registry creates readers and selects a matching module", () => {
  const vsName = [ "javascript", "typescript", "css", "html", "rust", "bash", "python" ];
  jest.isolateModules(() => {
    vsName.forEach(( sName ) => {
      jest.doMock( "../scripts/languages/" + sName, () => {
        const fCreate = ( f ) => ({
          sName,
          fDependency: f,
          faSource: () => ({ sMasked: "", asnComment: new Set() })
        });
        fCreate.sLanguageName = sName;
        fCreate.fbCanReadPath = ( sPath, sText ) => sText === sName;
        fCreate.faProgramForPath = ( sText, sPath ) => ({
          sName, sText, sPath
        });
        return fCreate;
      });
    });

    const aLanguages = require( "../scripts/languages/index.js" );
    const fDependencies = {};
    const maReader = aLanguages.faReaders( fDependencies );
    expect( aLanguages.asLanguageName ).toEqual( vsName );
    expect( Array.from( maReader.keys() )).toEqual( vsName );
    expect( Array.from( maReader.values()).every(( aReader ) => (
      aReader.fDependency === fDependencies
        && typeof aReader.faSource === "function"
    ))).toBe( true );
    expect( aLanguages.faProgramForPath( "bash", "test/tool.sh" )).toEqual({
      sName: "bash", sText: "bash", sPath: "test/tool.sh"
    });
    expect( aLanguages.faProgramForPath( "unknown", "README.md" )).toBe( null );
  });
});
