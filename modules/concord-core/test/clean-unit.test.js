"use strict";

const { fbClean } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @spec specs/artifact-markers.md
// @proves s-dila0o
// @proves s-mbcxy1
// @proves s-b8vvpd
// @proves s-n8uc4k
// @proves s-fsp1a2
// @proves s-tdw4gj
// @proves s-w8oal2
/* {#ut-b0ru1f} */ test( "scoped report refusal follows only refusing lists and completion rules", () => {
  const vsListKeys = [
    "vaUnresolved", "vaMarkerBad", "vaUnproved", "vaLinkBad", "vaStale",
    "vaIncomplete", "vaRootBad", "vaFenceUnclosed", "vaDangling",
    "vaFollowsBad", "vaNoCode", "vaNoImplementation", "vaNoTestedBy",
    "vaCodeRefBad", "vaSupersessionBad", "vaStatusConflict", "vaSideBad",
    "vaImplementationIdentityBad"
  ];
  const faMap = ( aOverrides = {} ) => ({
    bComplete: false,
    ...Object.fromEntries( vsListKeys.map(( sKey ) => [ sKey, [] ])),
    vaRuling: [], vaUnbacked: [], vaUncited: [], vaRederive: [],
    vaArch: [], vaUnstamped: [],
    ...aOverrides
  });

  expect( fbClean( faMap())).toBe( true );

  // Rulings, unbacked guards, uncited guidance, and non-refusing root findings
  // are reported but do not make a scoped report fail.
  expect( fbClean( faMap({
    vaRuling: [{}], vaUnbacked: [{}], vaUncited: [{}],
    vaRederive: [{}], vaArch: [{}], vaUnstamped: [{}]
  }))).toBe( true );

  // A bad guidance reference, dangling root list, or status conflict refuses.
  expect( fbClean( faMap({ vaFollowsBad: [{}] }))).toBe( false );
  expect( fbClean( faMap({ vaRootBad: [{}] }))).toBe( false );
  expect( fbClean( faMap({ vaStatusConflict: [{}] }))).toBe( false );

  // Completeness failures are reported but do not refuse an incomplete spec.
  expect( fbClean( faMap({
    vaIncomplete: [{}], vaNoTestedBy: [{}], vaUnproved: [{}],
    vaNoImplementation: [{}]
  }))).toBe( true );

  // Pending statements may lack proof and implementation without refusing a
  // complete spec, but ordinary unproved or unimplemented statements refuse.
  expect( fbClean( faMap({ bComplete: true,
    vaUnproved: [{ bNotImplemented: true }],
    vaNoImplementation: [{ bNotImplemented: true }]
  }))).toBe( true );
  expect( fbClean( faMap({ bComplete: true,
    vaUnproved: [{ bNotImplemented: false }]
  }))).toBe( false );
  expect( fbClean( faMap({ bComplete: true,
    vaNoImplementation: [{ bNotImplemented: false }]
  }))).toBe( false );
  expect( fbClean( faMap({ bComplete: true, vaNoTestedBy: [{}] })))
    .toBe( false );
});
