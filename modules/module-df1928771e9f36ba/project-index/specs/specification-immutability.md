# Specification Immutability

Statement ids: complete

* {#s-2e7f59 <m-4c6636} A relationship that names a deleted specification id is dangling even when the author created a replacement statement; the replacement does not inherit the old id.
* {#s-7a11b1 <arch,m-4c6636} Concord never automatically redirects a dangling specification reference to a replacement based on text similarity, position, shared roots, or a supplied replacement list.

## Durable integrity records

* {#s-a4k7q2 <m-100ceb} When a new motive makes an earlier motive no longer applicable, the earlier motive's direct supersession relationship names the new motive.
