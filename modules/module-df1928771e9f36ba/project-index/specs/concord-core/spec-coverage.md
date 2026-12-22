# Spec Coverage

Statement ids: complete

* {#s-aq5j0m <m-k8p3qv} `concord clean` discards incremental test and coverage records so the next incremental request must establish a new full-run baseline.
* {#s-u3j6cn <m-z7q4c2} `concord clean` removes the dirty worklist along with all incremental records; because no prior snapshot remains, the next incremental request must rebuild the baseline or fall back to a full run.
