"use strict";

const { fvtSpanForText, fbInSpan } = require(
  "./artifact-markdown-structure.js"
);
const {
  reTargetId, reTargetSlug, reTargetCollection, reTargetPath,
  fsKindForTarget
} = require( "./artifact-target-syntax.js" );

const reMarkerOpen = /\{#[a-z]-/g;
// @implements s-w2zn7d
// @implements s-eab7vh
// @implements s-l2muht
// @implements s-s0x8ie
// @implements s-ptc52y
// #im-f00ff419
// @tested-by #ut-4is82h
const reMarkerToken = new RegExp(
  "\\{#([a-z]-[^}\\s{]*)"
  + "(?: <((?:(?! >| parts=| surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: >((?:(?! parts=| surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: parts=((?:(?! surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: surface=((?:(?! via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: via=((?:(?! via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: for=((?:(?! via=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: via=((?:(?! via=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: superseded-by=([^}\\s]+))?"
  + "( probe(?= not-yet-implemented\\}|\\}))?"
  + "( not-yet-implemented(?=\\}))?(\\})?",
  "y"
);
const rePartLabel = /^[a-z0-9-]+$/;
const reStableLineId = /^[a-z]-[a-z0-9]{6}$/;
const reInclusionOpen = /\{[a-z]-/g;
const reInclusionToken = /\{([a-z]-[^}\s{]*)(\})?/y;
const reInclusionId = /^[a-z]-(?:[a-z0-9]{6}|\?[a-z0-9]+)$/;
const reIdPartWell = /^([a-z])-(?:([a-z0-9]{6})|\?([a-z0-9]*))$/;
const reRefId = /^([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?$/;
// @implements s-y462l3
// #im-6e899a90
// @tested-by #ut-m1exjg
const reRefLabel = /^([a-z])-\?([a-z0-9]+)$/;
// @implements s-9q4j2v
// @implements s-88fcif
// @implements s-9b6a12
// @implements s-33c561
// @implements s-wakfil
// @implements s-v20yz5
// @implements s-mig035
// #im-2a337390
// @tested-by #ut-hc7q2d
// @tested-by #ut-vr2ok3
const faRefParsed = ( sRef ) => {
  const vsId = sRef.match( reRefId );
  if( vsId !== null ){
    return {
      sRef,
      sId: vsId[ 1 ],
      sStamp: vsId[ 1 ][ 0 ] === "m" ? null : vsId[ 2 ] || null,
      sLabel: null,
      sType: vsId[ 1 ][ 0 ]
    };
  }
  const vsLabel = sRef.match( reRefLabel );
  return vsLabel === null
    ? null
    : {
      sRef, sId: null, sStamp: null, sLabel: vsLabel[ 2 ], sType: vsLabel[ 1 ]
    };
};
// @implements s-fc5ccj
// #im-b48a1622
// @tested-by #ut-gv8nwo
const sTypeLine = "spdmig";
const sTypeRoot = "sm";
const sTypeTargeted = "p";
const asNameForType = {
  s: "statement",
  p: "pointer",
  d: "definition",
  m: "motive",
  i: "interactive check",
  g: "guidance"
};
const fsGroup = ( vsGroup, n ) => (
  vsGroup[ n ] === undefined ? null : vsGroup[ n ]
);

// @implements s-8yzzoh
// @implements s-gry2es
// #im-9f0fa4aa
// @tested-by #ut-gra2yi
const fvnMarkerForText = ( sText ) => {
  const vtSpan = fvtSpanForText( sText );
  return Array.from( sText.matchAll( reMarkerOpen ), ( vs ) => vs.index )
    .filter(( n ) => !fbInSpan( vtSpan, n ));
};

// @implements s-8yzzoh
// @implements s-19r4k9
// @implements s-3da8c1
// @implements s-l2muht
// @implements s-s0x8ie
// @implements s-ptc52y
// @implements s-6dpng1
// @implements s-w2zn7d
// @implements s-5g60sn
// @implements s-vwf1wr
// @implements s-x7m9qd
// #im-79f20a4a
// @tested-by #ut-yoskjq
const faTokenAt = ( sText, nPos ) => {
  reMarkerToken.lastIndex = nPos;
  const vsGroup = reMarkerToken.exec( sText );
  const vsWell = vsGroup[ 1 ].match( reIdPartWell );
  return {
    sToken: vsGroup[ 0 ],
    sIdPart: vsGroup[ 1 ],
    sType: vsGroup[ 1 ][ 0 ],
    sList: fsGroup( vsGroup, 2 ),
    sTargets: fsGroup( vsGroup, 3 ),
    sParts: fsGroup( vsGroup, 4 ),
    sSurface: fsGroup( vsGroup, 5 ),
    sFor: fsGroup( vsGroup, 7 ),
    sVia: fsGroup( vsGroup, 6 ) === null
      ? fsGroup( vsGroup, 8 )
      : fsGroup( vsGroup, 6 ),
    bViaEarly: vsGroup[ 6 ] !== undefined,
    sSupersededBy: fsGroup( vsGroup, 9 ),
    bProbe: vsGroup[ 10 ] !== undefined,
    bNotImplemented: vsGroup[ 11 ] !== undefined,
    bClosed: vsGroup[ 12 ] !== undefined,
    bWell: vsWell !== null && sTypeLine.includes( vsGroup[ 1 ][ 0 ]),
    sBody: vsWell === null ? null : fsGroup( vsWell, 2 ),
    sLabel: vsWell === null ? null : fsGroup( vsWell, 3 )
  };
};

// @implements s-fc5ccj
// @tested-by #ut-wa9851
// #im-9f2ed756
const fsTypeLine = ( sType ) => (
  ( asNameForType[ sType ] || "unknown" ) + " (" + sType + ")"
);

const fsOnType = ( sWhat, sType ) => (
  sWhat + " on a line of type " + fsTypeLine( sType )
);

// @implements s-68e3b2
// @implements s-1f7d93
// @tested-by #ut-p0bkvd
// @tested-by #ut-6j8p2z
// #im-e4a7b63b
module.exports = {
  reMarkerOpen, reMarkerToken, rePartLabel, reStableLineId, reInclusionOpen,
  reInclusionToken, reInclusionId, reIdPartWell, reRefId, reRefLabel,
  sTypeLine, sTypeRoot, sTypeTargeted, asNameForType, reTargetId, faRefParsed,
  reTargetSlug, reTargetCollection, reTargetPath, fsGroup, fvnMarkerForText,
  faTokenAt, fsTypeLine, fsOnType, fsKindForTarget
};
