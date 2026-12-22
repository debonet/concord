"use strict";

jest.mock( "../scripts/languages/javascript", () => jest.fn(() => ({
  faHeader: ( aSource ) => ({ ...aSource, bDelegated: true })
})));

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-ynddle
/* {#ut-kkyuw5} */ test(
  "TypeScript reader declares test-file support and delegates its header reader",
  () => {
    const aReader = fCreateTypeScript({});
    const aSource = { nLineCode: 3, nLineDoc: 0 };

    expect( aReader.fbHasTestFiles()).toBe( true );
    expect( aReader.faHeader( aSource )).toEqual({
      nLineCode: 3, nLineDoc: 0, bDelegated: true
    });
    expect( fCreateJavaScript ).toHaveBeenCalled();
  }
);

/* {#ut-nmwyn4} */ test(
  "TypeScript reader accepts explicitly listed test files",
  () => {
    const aReader = fCreateTypeScript({});

    expect( aReader.fbHasTestFiles()).toBe( true );
  }
);
