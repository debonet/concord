# language registry

Statement ids: complete

{#s-48cda2 <arch} `faLanguageForPath(sPath, sText='')` returns the selected language reader or `null` when no reader applies; it is returned as a bound function by the language-registry factory.
* {#s-82q5dm <arch} A selected language reader exposes its `sName` and `ftComments(aFile)` comment-offset function.
* {#s-6h2vqd <arch} `ftMaskForPath(sText, sPath)` returns `[maskedText, commentOffsets]`, where `commentOffsets` is a `Set` of source offsets supplied by the selected language reader.
* {#s-xo7f0b <arch} `faCreateLanguageRegistry(dependencies)` returns `{maLanguage, faLanguageForPath, ftMaskForPath, fbTestPathForLanguage, fvsClassForFile}`; `maLanguage` maps supported language names to configured reader instances, and the returned lookup functions close over that registry instead of relying on a module-global map.
* {#s-1cvro5 <arch} `fvsClassForFile(sPath,sText)` returns the selected language reader's file-classification value, or `null` when no reader applies.
* {#s-ff4f84 <arch} `fbFileForLanguages(sPath, vsLanguage, sDirRoot)` returns true when the path has an extension configured for one of the named languages; otherwise it returns true only when a configured reader's `fbCanReadPath` accepts the target's first line and any reader requiring executable mode accepts only a target with executable mode. It returns false when no configured reader accepts the target or reading or stat fails.
* {#s-7debe7 <arch} `faCreateLanguageRegistry` also returns the bound `fbFileForLanguages(sPath, vsLanguage, sDirRoot)` function, which uses the registry's configured readers.
* {#s-88af36 <arch} `faCreateLanguageRegistry` returns `fsNormalForFile(sPath, sText)`, which selects a reader through the registry's bound `faLanguageForPath`, returns that reader's `fsNormal(sPath, sText)` when one applies, and otherwise returns the configured generic `fsNormal(sText)` result.
* {#s-7q4m9v <arch} `fbTestPathForLanguage(aLanguage, sPath)` uses `aLanguage.fbIsTestPath(sPath)` when present, and otherwise matches the path against `.test.<suffix>` for the reader's configured test suffixes.
* {#s-z5m2q7 <arch} `faCreateLanguageRegistry` receives `{fsNormal, fsCodeNormal, fvnLineStart, fnLineAt, fsPosix, ftCommentAt, fvaCallForRe, fvaFollowsForCommentReader, fvaMisplacedForFile}` as its configured adapter dependencies; misplaced-reference and directive-form behavior is supplied by its owning providers.
* {#s-65x8qd <m-efrniq} `languages/index.js` registers the supported language-reader modules, creates one configured instance for each module, and indexes those instances by their declared language name.
* {#s-6k8w9p <m-gd4p2n,m-crpm38} The JavaScript and TypeScript readers insert a stable test identity immediately before the test declaration using the comment form supported by that language, without changing the remaining source text.
* {#s-v87gpm <arch} JavaScript and CSS language readers recognize `@implements`, `@tested-by`, and `@checks` only in their supported comment syntax, including when a directive's payload is malformed.

## Dependencies

* `specs/language-readers.md` defines language-specific reading behavior.
* `specs/project-path-utilities.md` defines path normalization used by registry lookup.
* `specs/source-text-normalization.md` supplies the generic `fsNormal` fallback used by file-level normalization dispatch.
* `specs/code-text-normalization.md` supplies `fsCodeNormal` for language-classified source normalization.
* `specs/test-call-parser.md` defines the injected call parser used by language readers.
