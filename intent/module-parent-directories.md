> {#m-modpar} USER: "Add an optional `module_parent_directories` array to `concord.json`, for example `[\"packages\", \"modules\", \"themes\", \"plugins\"]`.

For each new module, the proposal must choose one configured parent; Concord derives the readable child directory from the module’s semantic name. Different modules may use different parents. Reject unsafe or unconfigured parents clearly. When the setting is absent, default to `[\"modules\"]`. Existing accepted module roots remain authoritative and must not move when this setting changes.

Update the affected tests and documentation. Commit, push, and deploy using Concord’s established release process."
