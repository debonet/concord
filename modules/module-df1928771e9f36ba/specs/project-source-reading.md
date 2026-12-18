# Project source reading

Statement ids: complete

## Purpose

Read and write project artifacts through the configured discovery and language-reading boundaries.

## API

* {#s-57qj65 <m-x6ducn} `faSourceReader(dependencyObject)` returns `{TreeReader}`, the configured project reader used by Concord commands and the relationship index.
* {#s-euw8hd <m-x6ducn} `TreeReader` exposes configured artifact discovery, source reads, and the writes required by remapping and migration operations.
* {#s-7gkzjj <arch} `TreeReader.faLanguageForPath(sPath,sText)` delegates to the configured language registry and returns the selected reader or `null` when no language applies.
* {#s-f9q1v6 <arch} `faSourceReader` receives the configured `fsNormalForFile(sPath,sText)` function from the language registry and exposes it unchanged as `TreeReader.fsNormalForFile(sPath,sText)`.
* {#s-ae0525 <arch} `TreeReader.ftMaskForPath(sText,sPath)` delegates to the configured language registry and returns `[maskedText, commentOffsets]` for the selected reader, where `commentOffsets` is the reader's `Set` of comment source offsets.
* {#s-1ecvra <m-x6ducn} The composed reader is assembled from specification, test, implementation, cache, worklist, and observation reader-method providers; each provider contributes methods through the dependency object and does not parse command-line arguments.

## Dependencies

* `specs/concord-process.md` defines the project directories, language readers, and settings consumed during discovery.
* `specs/language-registry.md` defines configured reader lookup and comment-aware source masking.
* `specs/artifact-parsing.md` defines the records emitted by readers and consumed by parsers.
* `specs/sidecar-overlay.md` defines the diff operation used to persist edits made through virtual sidecar views.
* `specs/sidecar-source-mapping.md` defines virtual source-line mapping for sidecars.
* `specs/sidecar-target-classification.md` defines how discovered sidecar targets are classified for reading.
* `specs/sidecar-reading.md` defines the provider that reads eligible sidecars into normalized virtual sources.
* `specs/project-path-walking.md` defines recursive discovery of project paths.
* `specs/project-source-assembly.md` defines assembly of discovered source paths into the model input.
