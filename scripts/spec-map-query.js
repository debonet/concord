"use strict";

const { faQueryLookupOperations } = require( "./spec-map-query-lookup.js" );
const { faQueryListOperations } = require( "./spec-map-query-list.js" );
const { faQueryRecordOperations } = require( "./spec-map-query-record.js" );
const { faQueryResetOperations } = require( "./spec-map-query-reset.js" );
const { faQueryWorklistOperations } = require( "./spec-map-query-worklist.js" );
const { faQueryHashOperations } = require( "./spec-map-query-hashes.js" );
const { faQueryArchOperations } = require( "./spec-map-query-arch.js" );

const faQueryOperations = ( a ) => {
  const aRecord = faQueryRecordOperations( a );
  const aReset = faQueryResetOperations({ ...a, ...aRecord });
  const aWorklist = faQueryWorklistOperations({
    ...a, ...aRecord, ...aReset
  });
  const aHashes = faQueryHashOperations( a );
  const aList = faQueryListOperations( a, aHashes.fzHashes );
  const aLookup = faQueryLookupOperations( a );
  const aArch = faQueryArchOperations( a );

  // @implements s-eltyao
  // #im-0a70863b
  // @tested-by #ut-8udpz7
  return {
    ...aRecord,
    ...aReset,
    ...aWorklist,
    ...aHashes,
    ...aList,
    ...aLookup,
    ...aArch,
    fasHashForTargets: a.fasHashForTargets
  };
};

module.exports = { faQueryOperations };
