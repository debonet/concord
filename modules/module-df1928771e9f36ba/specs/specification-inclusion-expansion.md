# Specification inclusion expansion

Statement ids: complete

## Purpose

Expand specification inclusions into the normalized text used for statement identity and relationship analysis.

## API

* {#s-53ztk4 <arch} `--assign` replaces a label
  reference in an inclusion with the id it gives that placeholder, and
  changes no other character of the inclusion.
{#s-ickx1f <arch} A malformed inclusion does not resolve, does not make its
  marker malformed, and is reported in (13), naming the spec, the line,
  the inclusion as written and what is wrong with it.
