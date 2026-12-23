"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsSection } = require( "./diagnostic-section-formatting.js" );
const { faUnderivedMotiveSection } = require(
  "./diagnostic-underived-motive-section.js"
);

const faRootSections = ({
  fsWords, fvsLineGrouped, fsLineForBad, fsLineForMarker
}) => {
  const rePartLabel = /^[a-z0-9-]+$/;
  const fsIdShown = ( aMarker ) => aMarker.sId || "placeholder";

  // @implements s-efoflb
  // #im-9e381cb8
  // @tested-by #it-drbjys
  // @tested-by #ut-7c0lwv
  const fsSurfaceShown = ( aMarker ) => (
    aMarker.sSurface !== null && rePartLabel.test( aMarker.sSurface )
      ? "  surface=" + aMarker.sSurface
      : ""
  );

  // @implements s-fm2sqk
  // @implements s-qmf2lg
  // @implements s-efoflb
  // #im-68baf621
  // @tested-by #it-ae4gs6
  // @tested-by #it-drbjys
  // @tested-by #ut-tvm0a2
  const fvsLineForRoot = ( aRoot ) => (
    [ fsPlace( aRoot.aMarker ) + "  " + fsIdShown( aRoot.aMarker ) ]
      .concat( aRoot.vaConclusion.map(( aC ) => (
        "  " + fsPlace( aC.aMarker ) + "  " + fsIdShown( aC.aMarker )
        + fsSurfaceShown( aC.aMarker ) + "  "
        + ( aC.bSatisfied ? "satisfied" : "unsatisfied" )
      )))
      .concat([ "  " + (
        aRoot.bCovered
          ? "covered"
          : aRoot.cSatisfied + " of " + aRoot.vaConclusion.length + " satisfied"
      )])
  );

  // @implements s-8zgyjt
  // @implements s-ym12bf
  // #im-18e308ac
  // @tested-by #it-nsyabp
  // @tested-by #ut-4vdy5k
  // @tested-by #ut-vdi9g2
  const fvsLineForArch = ( vaArch ) => fvsLineGrouped( vaArch, ( aArch ) => [
    "  " + aArch.aMarker.nLine + "  " + fsIdShown( aArch.aMarker ) + "  "
    + fsWords( aArch.aMarker.sText )
    + ( aArch.vsRef.length === 0 ? "" : "  beside " + aArch.vsRef.join( ", " ))
  ]);

  const fsSectionArch = ( vaArch ) => fsSection(
    "statements rooted in arch", fvsLineForArch( vaArch ), vaArch.length
  );

  // @implements s-88vyl6
  // #im-62947bfe
  // @tested-by #it-6gw50b
  // @tested-by #ut-ju1bvx
  const fsLineForRefEntry = ( aEntry ) => (
    fsPlace( aEntry.aMarker ) + "  " + fsIdShown( aEntry.aMarker ) + "  root "
    + ( aEntry.aRef.sId || aEntry.aRef.sRef )
  );

  // @implements s-rnxbde
  // #im-bdc03533
  // @tested-by #it-4xsrvz
  // @tested-by #ut-kuxlty
  const fsLineForRederive = ( aEntry ) => (
    aEntry.aRef.aTarget.sType === "s"
      ? fsLineForRefEntry( aEntry )
        + "  legacy stamped specification root; remove the hash suffix"
      : fsLineForRefEntry( aEntry ) + "  recorded " + aEntry.aRef.sStamp
        + "  current " + aEntry.aRef.aTarget.sHash
  );

  const { fvsSectionUnderived } = faUnderivedMotiveSection({
    fsWords, fsLineForMarker
  });

  // @implements s-cn2j53
  // @implements s-8zgyjt
  // @implements s-rnxbde
  // @implements s-88vyl6
  // @implements s-fm2sqk
  // @implements s-qmf2lg
  // @implements s-odp4bm
  // #im-4d189900
  // @tested-by #it-ptykpo
  // @tested-by #it-ae4gs6
  // @tested-by #it-drbjys
  // @tested-by #it-nsyabp
  // @tested-by #it-4xsrvz
  // @tested-by #it-6gw50b
  // @tested-by #ut-v1p4op
  // @tested-by #ut-v1p4op
  const fvsSectionRoot = ( aMap ) => [
    fsSection( "malformed root lists", aMap.vaRootBad.map( fsLineForBad )),
    fsSection(
      "roots", aMap.vaRoot.flatMap( fvsLineForRoot ), aMap.vaRoot.length
    ),
    fsSectionArch( aMap.vaArch ),
    fsSection(
      "re-derive: stale root references", aMap.vaRederive.map( fsLineForRederive )
    ),
    fsSection(
      "unstamped root references", aMap.vaUnstamped.map( fsLineForRefEntry )
    )
  ];

  return {
    fsLineForRederive, fsLineForRefEntry, fsSectionArch,
    fvsLineForArch, fvsLineForRoot, fvsSectionRoot, fvsSectionUnderived,
    fsSurfaceShown
  };
};

module.exports = { faRootSections };
