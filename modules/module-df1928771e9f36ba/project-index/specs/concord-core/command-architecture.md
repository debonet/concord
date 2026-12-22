# Command Architecture

Statement ids: complete

* {#s-k4md8p <m-b4h874} The relationship-index API exposes relationship data only and has no dependency on report-rendering functions; report composition imports diagnostic section renderers directly from the report-rendering module.
* {#s-is13sj <arch,m-t1m1ng} The top-level `concord <subcommand>` invocation measures elapsed time with a monotonic clock from before dispatch until the selected utility returns or fails.
* {#s-cql1ka <arch,m-t1m1ng} Every top-level `concord <subcommand>` invocation writes exactly one elapsed-time report to standard error, including successful commands, usage and other early exits, dispatch failures, and utility failures; calls among internal command functions do not emit additional elapsed-time reports.
* {#s-x7yalr <arch,m-t1m1ng} The elapsed-time report has the form `Concord elapsed [<subcommand>]: <duration>`, where `<duration>` uses hours and minutes only when needed, always includes seconds with millisecond precision, and includes the exact total milliseconds in parentheses.
* {#s-490nm3 <arch,m-t1m1ng} Timing reports do not write to or change standard output, command output formats, or command exit status.
* {#s-1wdy1l <arch,m-t1m1ng} Phase timing uses monotonic measurements around existing work and does not reread project files or add work whose cost materially changes command runtime.

## Dirty artifacts and direct mutation

