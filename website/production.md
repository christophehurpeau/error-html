---
title: Production
description: What the rendered error exposes, and what the production option hides.
sources:
  - src/index.ts
  - src/parseThrown.ts
  - src/parseErrorStack.ts
---

# Production

The default output is for the developer of the application. The `production` option is `false` unless you set it: `NODE_ENV` is not read.

## What the result contains

|                                                              | Default | `production: true` |
| ------------------------------------------------------------ | ------- | ------------------ |
| Error name                                                   | yes     | yes                |
| Error message                                                | yes     | yes                |
| Stack: function names, file paths, lines, dependencies       | yes     | no                 |
| Source code around each frame, comments and secrets included | yes     | no                 |

`appPath` is for readability, it hides nothing: the links and the Source Stack keep the absolute paths.

## Enable it everywhere except in development

```ts
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
  production: process.env.NODE_ENV !== "development",
});
```

With this condition, a server where `NODE_ENV` is missing does not show its source code. `NODE_ENV === "production"` does the opposite.

## The message is still shown

With `production: true`, the name and the message are sent as they are. The message of an unexpected error can contain a query, a host name or the data of a user. For these errors, log the error and send a fixed text:

```ts
import { createErrorHtmlRenderer } from "error-html";

class PublicError extends Error {
  override name = "PublicError";
}

const errorHtmlRenderer = createErrorHtmlRenderer({ production: true });

export const renderPublicError = (error: unknown): string => {
  if (error instanceof PublicError) return errorHtmlRenderer.render(error);
  console.error(error);
  return "<h1>Internal Server Error</h1>";
};
```

## Escaping

The name, the message, the stack and the source code are escaped, from version 0.6.1. **Update older versions**: text sent by a client and repeated in the message of an error could add markup to the page, or show a file of the server.

The default output still shows your source code. Do not serve it to anyone but the developer: not on a public staging server, for example.
