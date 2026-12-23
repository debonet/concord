# Specification roots

Statement ids: complete

## Purpose

Resolve specification and motive roots and expose their derivation relationships.

## API

* {#p-jf5kwz >modules/artifact-model/specs/specification-roots.md,modules/artifact-model/specs/specification-roots.md} `artifact-model.md` defines root references, derivation, and statement inclusion.
* {#p-sc7zms >specs/artifact-markers.md#line-types} `artifact-markers.md` defines the marker types that may participate in root relationships.

{#s-n8uc4k <arch} It exits non-zero when (13) holds an
  entry for that spec, a malformed root list or a malformed inclusion in it; (14), (15), (16) and (17) never
  change the exit code.
{#s-8wn2ou <m-ert2k3} `--root arch`
  prints list (15) over the whole tree and exits 0.
* {#s-mig027 <arch} Current motive root references use the bare stable `m-` id without a content hash; hashes on legacy motive references are removed by the deterministic `concord migrate strip-motive-hashes` migration.
* {#s-1f2z8r <arch} **The root query.** `--root <id>` prints the root's spec
  and line, then one line per conclusion as (14) gives it, then `covered`
  or the count satisfied, and exits 0; for a marked statement that is no
  root it says the statement has no conclusions and exits 0; for an id no
  spec marks, or a duplicate id, it names the problem on stderr, prints
  nothing on stdout and exits non-zero. 