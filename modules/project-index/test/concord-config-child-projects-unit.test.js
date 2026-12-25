"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );

const aBase = {
  name: "Fixture", suites: [{ name: "root", directories: [ "test" ]}],
  languages: [ "javascript" ], read_directories: [ "." ],
  ignored_directories: [ ".git", "node_modules" ],
  record_file: "test/checks.jsonl"
};

// @proves s-6g7x51
// @proves s-6g7x52
// @proves s-6g7x53
// @proves s-6g7x54
// @proves s-6g7x4c
// @proves s-6g7x4e
// @proves s-6g7x4n
// @proves s-6g7x5l
// @proves s-6g7x5s
/* {#ut-prjbd4} */ test( "accepts stable project identity and child boundary settings", () => {
  const aRead = faConfigForText( JSON.stringify({ ...aBase,
    project_id: "project-fedcba9876543210",
    child_projects: [{ project_id: "project-0123456789abcdef",
      module_id: "module-1111111111111111",
      path: "vendor/child", kind: "git-subproject", required: true }]
  }));
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.project_id ).toBe( "project-fedcba9876543210" );
  expect( aRead.aConfig.child_projects[ 0 ].path ).toBe( "vendor/child" );
  expect( aRead.aConfig.child_projects[ 0 ].module_id ).toBe( "module-1111111111111111" );
});

// @proves s-6g7x52
// @proves s-6g7x5c
// @proves s-6g7x4g
// @proves s-6g7x5s
/* {#ut-prjbd5} */ test.each([
  [{ project_id: "bad", path: "child", kind: "git-subproject", required: true }],
  [{ project_id: "project-0123456789abcdef", path: "../child", kind: "subtree", required: true }],
  [{ project_id: "project-0123456789abcdef", path: "child", kind: "other", required: true }],
  [{ project_id: "project-0123456789abcdef", module_id: "module-bad",
    path: "child", kind: "subtree", required: true }],
  [{ project_id: "project-0123456789abcdef", module_id: "module-1111111111111111",
    path: "child", kind: "subtree", required: false }],
  [[
    { project_id: "project-0123456789abcdef", path: "child", kind: "subtree", required: true },
    { project_id: "project-1123456789abcdef", path: "child", kind: "subtree", required: true }
  ]],
  [[
    { project_id: "project-0123456789abcdef", path: "one", kind: "subtree", required: true },
    { project_id: "project-0123456789abcdef", path: "two", kind: "subtree", required: true }
  ]],
  [[
    { project_id: "project-0123456789abcdef", module_id: "module-1111111111111111", path: "one", kind: "subtree", required: true },
    { project_id: "project-1123456789abcdef", module_id: "module-1111111111111111", path: "two", kind: "subtree", required: true }
  ]],
  [{ project_id: "project-0123456789abcdef", path: "child", kind: "subtree", required: "yes" }],
  [[
    { project_id: "project-0123456789abcdef", path: "child", kind: "subtree", required: true },
    { project_id: "project-1123456789abcdef", path: "child", kind: "subtree", required: true }
  ]]
])( "rejects malformed child boundary %#", ( aChild ) => {
  const aRead = faConfigForText( JSON.stringify({ ...aBase,
    project_id: "project-fedcba9876543210",
    child_projects: Array.isArray( aChild ) ? aChild : [ aChild ]
  }));
  expect( aRead.sProblem ).toMatch( /child_projects/u );
});
