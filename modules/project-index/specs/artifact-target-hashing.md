# Artifact Target Hashing

Statement ids: complete

* {#s-a4iq36 <arch} `TargetHasher(aModel, aEnv)` handles file, directory, and hash targets using the injected `fvaTargetForModel` resolver; code-reference resolution belongs to a separate provider.
* {#s-2h9x5f <arch} `TargetHasher` receives `aEnv.fsNormalForFile(sPath, sText)` and uses its language-specific normalized text when hashing file targets.
* {#s-zqlnzb <arch} A `p` line-id target's hash is the current text hash of the
  uniquely resolved marker; a missing or ambiguous marker has no hash.

## Dependencies

* `specs/artifact-target-resolution.md` supplies the resolved targets used for hashing.
* `specs/language-readers.md` supplies language-specific source normalization.

{#s-h9tc2m <m-sjwtwk} **Artifact content hash.** The implementation content hash for an artifact read through its sidecar is computed from the artifact's raw bytes, without language normalization; changing any byte in the artifact changes the hash, while changing only the sidecar does not change the artifact content hash.

