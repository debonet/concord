"use strict";

const { LineUnits } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-ddknwk
/* {#ut-j9lbjy} */ test( "unmeasured executions retain their command and merge the affected tests", () => {
  const units = new LineUnits();

  units.fAddUnmeasured( "node", "node child.js", [ 3 ]);
  units.fAddUnmeasured( "node", "node child.js", [ 5, 3 ]);

  const aEntry = units.aaUnmeasuredForKey.get( "node\0node child.js" );
  expect( aEntry ).toMatchObject({
    sKind: "node",
    sText: "node child.js"
  });
  expect( Array.from( aEntry.asnUnit ).sort(( nA, nB ) => nA - nB ))
    .toEqual([ 3, 5 ]);
  expect( units.aaUnmeasuredForKey.size ).toBe( 1 );
});

// @proves s-ddknwk
/* {#ut-kz9qsz} */ test( "unmeasured output lists each command with its affected test units", () => {
  const units = new LineUnits();
  units.aaUnmeasuredForKey.set( "node\0node child.js", {
    sKind: "node", sText: "node child.js", asnUnit: new Set([ 5, 3 ])
  });
  units.aaUnmeasuredForKey.set( "env\0env -i bash child.sh", {
    sKind: "env", sText: "env -i bash child.sh", asnUnit: new Set([ 4, 1 ])
  });

  expect( units.fvaUnmeasured( 6 )).toEqual([
    { sKind: "env", sText: "env -i bash child.sh", vnUnit: [ 1, 4 ]},
    { sKind: "node", sText: "node child.js", vnUnit: [ 3, 5 ]}
  ]);
});

// @proves s-ddknwk
/* {#ut-pl4vu2} */ test( "record merging preserves source lines and unmeasured child execution", () => {
  const units = new LineUnits();

  units.fAddRecord({
    aFile: {
      "src/child.js": {
        vnLine: [ 4, 2 ],
        avnUnitForLine: { 4: [ 2 ], 2: [ 1, 2 ] }
      }
    },
    vaUnmeasured: [{
      sKind: "node",
      sText: "node child.js",
      vnUnit: [ 5, 3 ]
    }]
  });

  expect( units.faFile( 3 )).toEqual({
    "src/child.js": {
      vnLine: [ 2, 4 ],
      avnUnitForLine: { 2: [ 1, 2 ], 4: [ 2 ] }
    }
  });
  expect( units.aaUnmeasuredForKey.get( "node\0node child.js" )).toMatchObject({
    sKind: "node",
    sText: "node child.js",
    asnUnit: new Set([ 3, 5 ])
  });
});
