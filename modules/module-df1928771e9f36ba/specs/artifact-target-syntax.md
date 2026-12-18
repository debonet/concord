# Artifact target syntax

Statement ids: complete

## Purpose

Classify the syntax of artifact targets independently from marker scanning and project-specific resolution.

## API

* {#s-8eu345 <arch} `fsKindForTarget(sTarget)` classifies a target string into the syntactic target forms defined by Concord's artifact markers, or reports that the string has no valid target form.
* {#s-m96pup <arch} Target-form classification reads no project files and does not resolve marker ids, filesystem paths, hashes, or project-collection matches.

## Dependencies

* {#p-mq755y >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#pointers} `artifact-markers.md` defines the accepted target forms classified by this module.
