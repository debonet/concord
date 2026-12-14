"use strict";

const { fvaGateForList, fvsLineGate: fvsLineGateFor } = require(
  "./validation-list-gate.js"
);
const { fvsLineStrictGate: fvsLineStrictGateFor } = require(
  "./validation-strict-gate.js"
);

// @implements s-33yzpe
// @implements s-k42t8e
// #im-b6fa1b63
// @tested-by #ut-wv8h47
const faValidationPolicy = ({
  fsPlace, fsRegion, fsLineForObsoleteSpec, fvaGateEntry,
  vtListRefusing, vaListFence, fbAlways
}) => {
  const fvsLineGate = fvsLineGateFor({
    vtListRefusing, vaListFence, fbAlways
  });
  const fvsLineStrictGate = fvsLineStrictGateFor({
    fsPlace, fsRegion, fsLineForObsoleteSpec, fvaGateEntry
  });

  return { fvaGateForList, fvsLineGate, fvsLineStrictGate };
};

module.exports = { faValidationPolicy, fvaGateForList };
