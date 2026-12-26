# Parsed-source cache

Statement ids: complete

## Purpose

Reuse parsed project-source data while invalidating entries when their recognized inputs change.

## Cache records

* {#s-itrb42 <m-x6ducn} `concord clean` removes all cached data for the current project, including entries from older checker fingerprints, and leaves all project data outside that cache unchanged.
* {#s-69o630 <m-sjv9gw} `concord clean` can run when the project's settings file is malformed.
* {#s-xo02s8 <arch,m-sjv9gw} `concord clean` writes `concord clean: cache cleared\n` to standard output and exits 0 whether or not the project already has cached data.

* {#s-7wb5lg <arch,m-sjv9gw} A cache-clearing filesystem error writes `concord clean: unable to clear cache: <reason>\n` to standard error and exits 1.
* {#s-t5w9qf <m-z7q4c2} The dirty worklist is stored under the project Concord cache and is preserved when individual parsed-file entries are invalidated; `concord clean` removes it with the other project caches.
