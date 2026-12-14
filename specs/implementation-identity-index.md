# Implementation identity index

Statement ids: complete

## Purpose

Associate persistent implementation-group identities with indexed code-reference groups.

## API

* {#s-8eb954 <arch} `faImplementationIdentityState(vaCode, vaCodeRef, aConfig)` requires `aConfig.faLanguageForPath(sPath, sText)` and accepts an optional `aConfig.nImplementationIdentityVersion`; when omitted, it treats the project as pre-migration, and only version `1` makes persistent group identities mandatory. It returns implementation-identity findings, persistent group identities, and code-reference records in `{vaImplementationIdentityBad, vaImplementationGroup, vaCodeRef}`.

## Dependencies

* `specs/implementation-region-index.md` defines source regions associated with implementation-reference groups.
* `specs/implementation-identity-syntax.md` defines how source identity markers are recognized before indexing.
* `specs/language-readers.md` defines language comment offsets.
* `specs/artifact-markers.md` defines persistent implementation-group identity markers.
