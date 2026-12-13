"use strict";

const { faProblemForObject } = require( "../scripts/concord-config.js" );

// @proves s-zstgty
// @proves s-wz50rh
// @proves s-y64nb6
/* {#ut-efruly} */ test( "object schema validation rejects non-objects, missing required members, and reports exact paths", () => {
  const aSchema = {
    name: {
      bRequired: true,
      fsProblem: ( x ) => typeof x === "string" ? null : "is not a string"
    },
    optional: {
      bRequired: false,
      fsProblem: () => null
    },
    nested: {
      bRequired: false,
      faProblem: ( x, sMember ) => ({
        sMember: sMember + ".child",
        sProblem: "is invalid"
      })
    }
  };

  expect( faProblemForObject( aSchema, null, "settings" )).toEqual({
    sMember: "settings",
    sProblem: "is not a JSON object"
  });
  expect( faProblemForObject( aSchema, [], "settings" )).toEqual({
    sMember: "settings",
    sProblem: "is not a JSON object"
  });
  expect( faProblemForObject( aSchema, { extra: true }, "settings" )).toEqual({
    sMember: "settings.extra",
    sProblem: "is not a member Concord names"
  });
  expect( faProblemForObject( aSchema, { optional: "ok" }, "settings" ))
    .toEqual({ sMember: "settings.name", sProblem: "is missing" });
  expect( faProblemForObject(
    aSchema, { name: "valid", nested: {} }, "settings"
  )).toEqual({ sMember: "settings.nested.child", sProblem: "is invalid" });
  expect( faProblemForObject( aSchema, { name: "valid" }, "settings" ))
    .toBeNull();
});
