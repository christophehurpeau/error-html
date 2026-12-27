import assert from "node:assert/strict";
import { unlinkSync, writeFileSync } from "node:fs";
import test from "node:test";
import { createErrorHtmlRenderer } from "./index.ts";

test("highlightLine uses modern highlight classes for JavaScript", () => {
  const renderer = createErrorHtmlRenderer();
  const result = renderer.highlightLine("const answer = 42;\n", 1);

  assert.match(result, /hljs-keyword/);
  assert.match(result, /hljs-number/);
});

test("highlightLine supports TypeScript syntax", () => {
  const renderer = createErrorHtmlRenderer();
  const result = renderer.highlightLine(
    "const value: string = 'ok';\n",
    1,
    "typescript",
  );

  assert.match(result, /hljs-keyword/);
  assert.match(result, /hljs-string/);
});

test("render includes the error header and stack section", () => {
  const renderer = createErrorHtmlRenderer();
  const error = new Error("boom");
  error.name = "ExampleError";

  const result = renderer.render(error);

  assert.match(result, /ExampleError/);
  assert.match(result, /Stack:/);
  assert.match(result, /Source Stack:/);
});

test("render closes every div it opens", () => {
  for (const production of [false, true]) {
    const result = createErrorHtmlRenderer({ production }).render(
      new Error("boom"),
    );
    assert.equal(
      result.match(/<div[\s>]/g)?.length,
      result.match(/<\/div>/g)?.length,
    );
    assert.match(result, /<\/div>$/);
  }
});

test("renderStack keeps local file links for stack frames", () => {
  const renderer = createErrorHtmlRenderer();
  const tempFilePath = "/tmp/error-html-test-example.js";
  writeFileSync(tempFilePath, "const answer = 42;\n");

  try {
    const error = new Error("boom");
    error.stack = `Error: boom\n    at test (file://${tempFilePath}:1:1)`;

    const result = renderer.renderStack(error);

    assert.match(result, /file:\/\/\/tmp\/error-html-test-example\.js/);
    assert.match(result, /File content :/);
  } finally {
    unlinkSync(tempFilePath);
  }
});

test("replaceAppInFilePath rewrites paths under the app root", () => {
  const renderer = createErrorHtmlRenderer({ appPath: "/Users/me/project" });

  assert.equal(
    renderer.replaceAppInFilePath("/Users/me/project/src/index.ts"),
    "APP/src/index.ts",
  );
});

test("replaceAppInFilePath only matches whole directories", () => {
  for (const appPath of ["/app", "/app/"]) {
    const renderer = createErrorHtmlRenderer({ appPath });

    assert.equal(renderer.replaceAppInFilePath("/app/x.js"), "APP/x.js");
    assert.equal(
      renderer.replaceAppInFilePath("/app-other/x.js"),
      "/app-other/x.js",
    );
  }
});

test("renderStack keeps the name of node modules when appPath is the cwd", () => {
  const renderer = createErrorHtmlRenderer({ appPath: process.cwd() });
  const error = new Error("boom");
  error.stack =
    "Error: boom\n    at runNextTicks (node:internal/process/task_queues:65:5)";

  assert.match(
    renderer.renderStack(error),
    /#0 node:internal\/process\/task_queues:65:5 runNextTicks/,
  );
});

test("replaceAppInFilePath leaves relative paths unchanged", () => {
  const renderer = createErrorHtmlRenderer({ appPath: "/Users/me/project" });

  assert.equal(
    renderer.replaceAppInFilePath("../../node_modules/pkg/index.js"),
    "../../node_modules/pkg/index.js",
  );
});

test("replaceAppInFilePath leaves paths outside the app root unchanged", () => {
  const renderer = createErrorHtmlRenderer({ appPath: "/Users/me/project" });

  assert.equal(
    renderer.replaceAppInFilePath("/tmp/example.js"),
    "/tmp/example.js",
  );
});

test("openLocalFile uses the custom file protocol", () => {
  const renderer = createErrorHtmlRenderer({ fileProtocol: "custom" });

  assert.match(
    renderer.openLocalFile("/tmp/example.js", 1, 2),
    /href="custom:\/\/\/tmp\/example\.js\?1:2"/,
  );
});

test("openLocalFile links to the position in VS Code", () => {
  for (const fileProtocol of ["vscode", "vscode-insiders"]) {
    const { openLocalFile } = createErrorHtmlRenderer({ fileProtocol });

    for (const [line, column, position] of [
      [1, 2, ":1:2"],
      [1, null, ":1"],
      [null, null, ""],
    ] as const) {
      assert.equal(
        openLocalFile("/tmp/example.js", line, column),
        `<a download href="${fileProtocol}://file/tmp/example.js${position}">`,
      );
    }
  }
});

test("render omits stack sections in production mode", () => {
  const renderer = createErrorHtmlRenderer({ production: true });
  const error = new Error("boom");
  error.name = "ExampleError";

  const result = renderer.render(error);

  assert.match(result, /ExampleError/);
  assert.doesNotMatch(result, /Stack:/);
  assert.doesNotMatch(result, /Source Stack:/);
});

test("renderStack returns nothing in production mode", () => {
  const renderer = createErrorHtmlRenderer({ production: true });

  assert.equal(renderer.renderStack(new Error("boom")), "");
});

test("render escapes the name, the function names and the paths", () => {
  const error = new Error("boom");
  error.name = "<img src=name>";
  error.stack =
    "Error: boom\n    at <img src=fn> (/tmp/<img src=path>.js:1:1)\n    at /tmp/<img src=anonymous>.js:1:1";

  for (const production of [false, true]) {
    const result = createErrorHtmlRenderer({ production }).render(error);
    assert.doesNotMatch(result, /<img/);
    assert.match(result, /&lt;img src=name&gt;/);
  }
  const result = createErrorHtmlRenderer().renderStack(error);
  assert.match(result, /&lt;img src=fn&gt;/);
  assert.match(result, /&lt;img src=path&gt;/);
  assert.match(result, /&lt;img src=anonymous&gt;/);
});

test("a message that looks like a frame does not show a file", () => {
  const renderer = createErrorHtmlRenderer();
  const tempFilePath = "/tmp/error-html-test-secret.txt";
  // a single word, not split by the highlighting, and not written as is in this
  // file, which is shown for its own frames
  const secret = "secret".repeat(2);
  writeFileSync(tempFilePath, `${secret}\n`);

  try {
    for (const message of [
      `not found at ${tempFilePath}:1:1`,
      `not found\n    at x (${tempFilePath}:1:1)`,
      `not found\n    at x (${tempFilePath}:1:1)\n`,
    ]) {
      const error = new Error(message);
      const result = renderer.render(error);
      assert.ok(!result.includes(secret), message);
      // the frames of the error are still there, with their source
      assert.match(result, /File content :/);

      error.message = `wrapped: ${message.trim()}!`;
      assert.ok(!renderer.render(error).includes(secret), message);
    }
  } finally {
    unlinkSync(tempFilePath);
  }
});
