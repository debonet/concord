"use strict";

const { faQueryLookupOperations } = require( "../../query/scripts/query-lookup.js" );
const { faQueryListOperations } = require( "./query-list.js" );
const { faQueryRecordOperations } = require( "./query-record.js" );
const { faQueryResetOperations } = require( "./query-reset.js" );
const { faQueryWorklistOperations } = require( "./query-worklist.js" );
const { faQueryHashOperations } = require( "../../query/scripts/query-hashes.js" );
const { faQueryArchOperations } = require( "./query-architecture.js" );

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

  // @implements s-hbugc9
  // @tested-by #ut-wr21v8
  // #im-0a70863b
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
