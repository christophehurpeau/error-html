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

const getTitleAndMessage = (html: string): (string | undefined)[] => [
  /<h1[^>]*>([^<]*)<\/h1>/.exec(html)?.[1],
  /<\/h1>\n<pre[^>]*>([^<]*)<\/pre>/.exec(html)?.[1],
];

test("render accepts any thrown value", () => {
  const circular: Record<string, unknown> = { code: 42n };
  circular.self = circular;

  for (const [thrown, name, message] of [
    [undefined, "Error", "undefined"],
    [null, "Error", "null"],
    ["<b>boom</b>", "Error", "&lt;b&gt;boom&lt;/b&gt;"],
    [42n, "Error", "42"],
    [Symbol("boom"), "Error", "Symbol(boom)"],
    [{ code: 42 }, "Error", "{ code: 42 }"],
    [Object.create(null), "Error", "[Object: null prototype] {}"],
    [circular, "Error", "&lt;ref *1&gt; { code: 42n, self: [Circular *1] }"],
    [{ message: "boom" }, "Error", "boom"],
    [{ name: "ApiError", message: "boom" }, "ApiError", "boom"],
    [Object.assign(new Error("boom"), { name: undefined }), "Error", "boom"],
    [Object.assign(new Error("boom"), { stack: undefined }), "Error", "boom"],
  ] as const) {
    const renderer = createErrorHtmlRenderer();
    const result = renderer.render(thrown);
    assert.deepEqual(getTitleAndMessage(result), [name, message]);
    assert.doesNotThrow(() => renderer.renderStack(thrown));
  }
});

test("render does not show the properties of an object in production", () => {
  const renderer = createErrorHtmlRenderer({ production: true });

  assert.deepEqual(getTitleAndMessage(renderer.render({ token: "abc" })), [
    "Error",
    undefined,
  ]);
  assert.deepEqual(getTitleAndMessage(renderer.render("boom")), [
    "Error",
    "boom",
  ]);
});

test("the stack of an object that is not an error does not show a file", () => {
  const renderer = createErrorHtmlRenderer();
  const stack = `Error: boom\n    at test (${import.meta.filename}:1:1)`;

  for (const thrown of [
    { stack },
    { message: "boom", stack },
    // the frames cannot be told apart from the message
    Object.assign(new Error("boom"), { message: { boom: true }, stack }),
  ]) {
    const result = renderer.renderStack(thrown);
    assert.match(result, /#0 .*index\.test\.ts:1:1/);
    assert.doesNotMatch(result, /File content :/);
  }
  assert.match(
    renderer.renderStack(Object.assign(new Error("boom"), { stack })),
    /File content :/,
  );
});

test("render and renderStack do not depend on this", () => {
  const { render, renderStack } = createErrorHtmlRenderer();

  assert.match(render(new Error("boom")), /File content :/);
  assert.match(renderStack(new Error("boom")), /File content :/);
});

test("appPath matches the paths of file URLs that need encoding", () => {
  const renderer = createErrorHtmlRenderer({ appPath: "/srv/my app" });
  const error = new Error("boom");
  error.stack =
    "Error: boom\n    at run (file:///srv/my%20app/src/caf%C3%A9.js:1:2)";

  const result = renderer.renderStack(error);
  assert.match(result, />APP\/src\/café\.js:1:2</);
  // the link stays a valid URL
  assert.match(result, /href="file:\/\/\/srv\/my%20app\/src\/caf%C3%A9\.js/);

  // not the URL of a local file: shown as it is
  error.stack = "Error: boom\n    at run (file://host/a%20b.js:1:2)";
  assert.match(renderer.renderStack(error), /host\/a%20b\.js:1:2/);
});

test("a message removed after the creation does not show a file", () => {
  const renderer = createErrorHtmlRenderer();
  const tempFilePath = "/tmp/error-html-test-removed.txt";
  const secret = "secret".repeat(2);
  writeFileSync(tempFilePath, `${secret}\n`);

  try {
    for (const message of [
      `not found at ${tempFilePath}:1:1`,
      `\n    at x (${tempFilePath}:1:1)`,
    ]) {
      const error = new Error(message);
      error.message = "";
      assert.ok(!renderer.render(error).includes(secret), message);
    }
  } finally {
    unlinkSync(tempFilePath);
  }

  // an error created without a message keeps its source code
  // oxlint-disable-next-line unicorn/error-message
  assert.match(renderer.render(new Error()), /File content :/);
});
