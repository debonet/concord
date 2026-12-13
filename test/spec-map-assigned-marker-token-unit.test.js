"use strict";

const { fsTokenAssigned } = require( "../scripts/spec-map-index.js" );

// @proves s-41v1mp
/* {#ut-j5fa8k} */ test( "changes the marker id while preserving its other parts", () => {
  expect( fsTokenAssigned({
    sParts: "web", sSurface: "browser", bViaEarly: false,
    sFor: "main", sVia: "prompt", bProbe: true,
    bNotImplemented: true
  }, "m-abc123", "m-root@1234567,arch", "p-ref,arch" )).toBe(
    "{#m-abc123 <m-root@1234567,arch >p-ref,arch parts=web"
      + " surface=browser for=main via=prompt probe not-yet-implemented}"
  );
  expect( fsTokenAssigned({
    sParts: null, sSurface: null, bViaEarly: false,
    sFor: null, sVia: null, bProbe: false, bNotImplemented: false
  }, "s-abc123", null, null )).toBe( "{#s-abc123}" );
});
