# Observation analysis

Statement ids: complete

## Purpose

Compose observation records and citation findings for project analysis.

## API

* {#s-0c51b8 <arch} `faObsLists(aModel, aAnalysis, sPathSpec)` returns full observation lists for the unscoped model; for a scoped spec it returns `{bObs:false, vaObsBad:[], vaCitationDangling:[], vaObsLike:[]}`.
* {#s-hf5hn9 <arch} For an unscoped model, `faObsLists` returns `{bObs:true, ...faObservationsForModel(aModel, aAnalysis.aStmtList.fbSatisfied)}`; the observation input combines `aModel.aObsInput`, `aModel.vaSpecParsed`, and `aModel.aParseCache`, with satisfaction derived from the statement analysis.
* {#s-vq6mbm <arch} `faCreateObservationAnalysis({faObservations, fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan, fvnLineStart, fnLineAt, fsWords, fsTypeLine, fvsClassForFile})` returns `{faObsLists, faKitForModel, faObservationsForModel}`; `faKitForModel(aModel, fbSatisfied)` returns `{fvsKindForLines,fvaBlockForKind,fvtSpanForText,fbInSpan,fvnLineStart,fnLineAt,fsWords,fsTypeLine,fvsClassForFile,faMarkerForId,fbBodyInSpec,fbSatisfied?}`, creating marker-id and body-in-spec closures from model indexes; `faObservationsForModel(aModel,fbSatisfied)` invokes the injected observation engine with the model's observation input, parsed specs, parse cache, and that kit.

## Dependencies

* `specs/observations/observations.md` defines observation entries, citations, and their validation.
* `specs/relationship-analysis.md` defines the analysis composition that consumes these lists.
* The observation engine receives Markdown structure and source-line helpers from `artifact-markdown-structure` and `source-text-utilities`, terms from `query-term-analysis`, marker type names from `artifact-reference-syntax`, and file classification from `language-registry`.
