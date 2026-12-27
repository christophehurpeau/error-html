---
name: error-html
description: "Render a JavaScript error as an HTML error page with error-html: name, message, stack frames with their source code. Covers createErrorHtmlRenderer in a Node.js HTTP server and what must not reach the client in production. Load when writing the error handler or the development error page of a server, when showing a stack trace in the browser, or when the code imports error-html."
sources:
  - src/index.ts
  - src/parseErrorStack.ts
---

# error-html

```ts
import type { ServerResponse } from "node:http";
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(), // shown as APP in the frames
  production: process.env.NODE_ENV !== "development",
});

export const sendError = (response: ServerResponse, thrown: unknown): void => {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  response.writeHead(500, { "content-type": "text/html; charset=utf-8" });
  response.end(
    `<!doctype html><html><body>${errorHtmlRenderer.render(error)}</body></html>`,
  );
};
```

## Rules

- Server code only: it reads the source files from the disk.
- `render` returns a fragment that does not close its first `<div>`. Put it last in the `<body>`.
- When `error.message` is changed after the error is created, the frames are shown without their source code. Pass `cause` to a new error instead.
- Convert thrown values that are not errors, as above: `render` throws on `null` and `undefined`.
- `error.cause` and `AggregateError` `errors` are not rendered. Render them with their own call.
- Call `errorHtmlRenderer.render(error)` as a method. `const { render } = errorHtmlRenderer` throws outside production.
- The page needs inline styles and inline scripts. Do not send it with a Content-Security-Policy that blocks them.

## Common mistakes

### CRITICAL: relying on `NODE_ENV` or `appPath` to hide the source code

`production` is `false` by default and `NODE_ENV` is not read: the client receives the source code and the absolute paths. `appPath` only shortens the displayed paths.

```ts
import { createErrorHtmlRenderer } from "error-html";

// Wrong: the source code is sent in production
createErrorHtmlRenderer({ appPath: process.cwd() });

// Correct: hidden unless the environment is explicitly development
createErrorHtmlRenderer({
  appPath: process.cwd(),
  production: process.env.NODE_ENV !== "development",
});
```

### HIGH: sending the message of an unexpected error

`production: true` still renders `error.message`, which can contain a query, a host name or personal data. In production, render only the errors written for the user, and answer the others with a fixed text after logging them.

### HIGH: `renderStack` in production

`renderStack` ignores `production` and always returns source code. Use `render`.
