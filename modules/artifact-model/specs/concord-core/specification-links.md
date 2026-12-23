# Specification Links

Statement ids: complete



* {#s-33c561 <m-4c6636} Through 2027-03-11, Concord accepts both the canonical `s-xxxxxx` target and the legacy `s-xxxxxx@hhhhhhh` target in relationships to specification statements.
* {#s-48b70d <m-4c6636} After the legacy period, a relationship using the removed hash-qualified form is reported as malformed legacy syntax with instructions to remove the suffix while preserving its `s-` id; a bare link to a deleted id remains a dangling reference.

## User-visible output

* {#s-7f2d80 <m-4c6636} If an earlier Concord specification describes hash-qualified specification links or hash-based stale-link behavior, this specification defines their migration and cutoff: legacy checks apply only through 2027-03-11, and the hash-free rules apply starting with releases dated 2027-03-12.
* {#s-9b6a12 <m-4c6636} Hashes on links to artifact types other than `s` keep the behavior defined for those artifact types; this change removes only hashes from links whose target is a specification statement.

## Resolution and diagnostics

