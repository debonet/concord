# Artifact target hashing

Statement ids: complete

## Purpose

Compute hashes for file, directory, and hash targets after resolving their target identities.

## API

* {#s-a4iq36 <arch} `TargetHasher(aModel, aEnv)` handles file, directory, and hash targets using the injected `fvaTargetForModel` resolver; code-reference resolution belongs to a separate provider.
* {#s-2h9x5f <arch} `TargetHasher` receives `aEnv.fsNormalForFile(sPath, sText)` and uses its language-specific normalized text when hashing file targets.
* {#s-zqlnzb <arch} A `p` line-id target's hash is the current text hash of the
  uniquely resolved marker; a missing or ambiguous marker has no hash.

## Dependencies

* `specs/artifact-target-resolution.md` supplies the resolved targets used for hashing.
* `specs/language-readers.md` supplies language-specific source normalization.
