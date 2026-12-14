"use strict";

const faCreateSidecarTargetClassifier = ({ faLanguageForPath }) => {
  // @implements s-f50d11
  // @implements s-q8p4mt
  // @implements s-c2bc48
  // @implements s-zpv3y7
  // #im-a33a24d9
  // @tested-by #ut-a5ui1w
  const fsSidecarTargetState = (
    sPathFile, sKind, vsTestPath, fsTextAt, fbFileRead
  ) => sKind === null ? "absent"
    : sKind !== "file" ? "not a regular file"
    : sPathFile.endsWith( ".concord" ) ? "side file"
    : vsTestPath.has( sPathFile )
      ? typeof faLanguageForPath( sPathFile, fsTextAt( sPathFile ))
        ?.fInsertTestIdentity === "function"
          ? "test file" : "test identity sidecar"
      : fbFileRead( sPathFile ) ? "commentable" : "read";

  return { fsSidecarTargetState };
};

module.exports = { faCreateSidecarTargetClassifier };
