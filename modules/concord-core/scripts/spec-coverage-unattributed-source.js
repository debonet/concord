"use strict";

// @implements s-ztq1ar
// @tested-by #ut-r75pvl
// @tested-by #ut-w5ux4k
// #im-e387f760
const fbHasUnattributedSourceDelta = ( avzDelta ) => (
  Object.keys( avzDelta ).some(( sPath ) => {
    const sPathPosix = sPath.replace( /\\/g, "/" );
    const bCoverageRecorder = (
      /(?:^|\/)scripts\/spec-coverage-(?:context|setup|window(?:-tracker)?)\.js$/
        .test( sPathPosix )
    );
    const bTestTree = /(?:^|\/)(?:test|tests|__tests__)\//
      .test( sPathPosix );
    return !bCoverageRecorder && !bTestTree;
  })
);

module.exports = { fbHasUnattributedSourceDelta };
