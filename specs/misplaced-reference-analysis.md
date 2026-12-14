# Misplaced reference analysis

Statement ids: complete

## Purpose

Find Concord relationship directives placed after source content where their comment is not a standalone directive line.

## API

* {#s-y8m2wd <arch} `faCreateMisplacedReferenceAnalysis({faLanguageForPath, aFormLink, aFormGuard, aFormImplements, aFormTestedBy, aFormChecks})` returns `{faRefMisplacedAt, fvaMisplacedForFile}` using the configured language lookup and directive forms.
* {#s-4q8n2d <arch} The returned `faRefMisplacedAt(aFile, vsLine, nLine, sAfter, nComment)` returns diagnostic records `{sPath, nLine, sKind, sTarget, sStamp, bWell:false, bMisplaced:true, sText}` for relationship directives whose source line has non-whitespace content before the directive comment; `nLine` is one-based and `sText` is the trimmed original line.
* {#s-8p1r6c <arch} The returned `fvaMisplacedForFile(aFile, nLineHeaderEnd)` scans language-recognized line and block comments outside the file header, delegates matching directives to `faRefMisplacedAt`, and returns the resulting diagnostic records sorted by source location.
* {#s-5n8rw2 <arch} Misplaced-reference analysis resolves the directive's written form sufficiently to report its kind, target, and stamp, but does not resolve the target against indexed artifacts or change source-group scope.

## Dependencies

* `specs/language-registry.md` defines configured language selection and comment readers.
* `specs/implementation-reference-parsing.md` defines implementation, test, and interactive-check directive forms.
* `specs/test-directive-syntax.md` defines test proof and guard directive forms.
* `specs/artifact-markers.md` defines the relationships recognized as directives.
