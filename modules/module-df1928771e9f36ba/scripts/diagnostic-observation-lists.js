"use strict";

// @implements s-99gqqj
// #im-0cf79f21
// @tested-by #it-gr3ze5
// @tested-by #ut-kjw9vq
const faObservationLists = ({ fsLineOf }) => {
  const aListObsBad = {
    nList: 34, sKey: "vaObsBad", fsLine: fsLineOf
  };
  // @implements s-m4ejnc
  // #im-de4c2c3d
  // @tested-by #it-v28gdm
  // @tested-by #it-c67w6t
  // @tested-by #ut-umdziu
  const aListCitationDangling = {
    nList: 35, sKey: "vaCitationDangling", fsLine: fsLineOf
  };
  return { aListObsBad, aListCitationDangling };
};

module.exports = { faObservationLists };
