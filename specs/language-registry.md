# Language registry

Statement ids: complete

## Purpose

Select the language reader for a project source path and provide its comment-aware source mask.

## API

* {#s-71c3e9 <arch} When a configured language reading recognizes a source file by its shebang or another `fbCanReadPath` rule, source discovery applies that same rule when enumerating files, including extensionless executable scripts.

* {#s-48cda2 <arch} `faLanguageForPath(sPath, sText='')` returns the selected language reader or `null` when no reader applies; it is returned as a bound function by the language-registry factory.
* {#s-82q5dm <arch} A selected language reader exposes its `sName` and `ftComments(aFile)` comment-offset function.
* {#s-6h2vqd <arch} `ftMaskForPath(sText, sPath)` returns `[maskedText, commentOffsets]`, where `commentOffsets` is a `Set` of source offsets supplied by the selected language reader.
* {#s-xo7f0b <arch} `faCreateLanguageRegistry(dependencies)` returns `{maLanguage, faLanguageForPath, ftMaskForPath, fbTestPathForLanguage, fvsClassForFile}`; `maLanguage` maps supported language names to configured reader instances, and the returned lookup functions close over that registry instead of relying on a module-global map.
* {#s-1cvro5 <arch} `fvsClassForFile(sPath,sText)` returns the selected language reader's file-classification value, or `null` when no reader applies.
* {#s-ff4f84 <arch} `fbFileForLanguages(sPath, vsLanguage, sDirRoot)` returns true when the path has an extension configured for one of the named languages; otherwise it returns true only when a configured reader's `fbCanReadPath` accepts the target's first line and any reader requiring executable mode accepts only a target with executable mode. It returns false when no configured reader accepts the target or reading or stat fails.
* {#s-7debe7 <arch} `faCreateLanguageRegistry` also returns the bound `fbFileForLanguages(sPath, vsLanguage, sDirRoot)` function, which uses the registry's configured readers.
* {#s-88af36 <arch} `faCreateLanguageRegistry` returns `fsNormalForFile(sPath, sText)`, which selects a reader through the registry's bound `faLanguageForPath`, returns that reader's `fsNormal(sPath, sText)` when one applies, and otherwise returns the configured generic `fsNormal(sText)` result.
* {#s-7q4m9v <arch} `fbTestPathForLanguage(aLanguage, sPath)` uses `aLanguage.fbIsTestPath(sPath)` when present, and otherwise matches the path against `.test.<suffix>` for the reader's configured test suffixes.
* {#s-z5m2q7 <arch} `faCreateLanguageRegistry` receives `{fsNormal, fsCodeNormal, fvnLineStart, fnLineAt, fsPosix, ftCommentAt, fvaCallForRe, fvaFollowsForCommentReader, fvaMisplacedForFile}` as its configured adapter dependencies; misplaced-reference and directive-form behavior is supplied by its owning providers.

## Dependencies

* `specs/language-readers.md` defines language-specific reading behavior.
* `specs/project-path-utilities.md` defines path normalization used by registry lookup.
* `specs/source-text-normalization.md` supplies the generic `fsNormal` fallback used by file-level normalization dispatch.
* `specs/code-text-normalization.md` supplies `fsCodeNormal` for language-classified source normalization.
* `specs/test-call-parser.md` defines the injected call parser used by language readers.
