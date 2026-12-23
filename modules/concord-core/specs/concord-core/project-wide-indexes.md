# Project-wide source indexes

Statement ids: complete

## Index layers


* {#s-ca0ee9 <m-9cpj4x} `get` and `find` query the persistent tag-location index; when its freshness metadata identifies changed files, they update entries for those files and remove entries for deleted files before resolving requested tags.
* {#s-84263e <m-9cpj4x} Diagnostics and validation may read current settings, integrity ledgers, module maps, observations, and other policy state they verify; those reads do not cause unchanged source files to be reread.
* {#s-4e2e49 <m-9cpj4x} A coverage measurement reads or executes the source and test inputs required to collect fresh execution evidence; its relationship attribution queries the shared parsed model, and coverage reports use the indexed links plus the recorded measurement.
