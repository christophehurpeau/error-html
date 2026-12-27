> For AI agents: the complete documentation index is available at https://christophehurpeau.github.io/error-html/llms.txt, the full documentation bundle is available at https://christophehurpeau.github.io/error-html/llms-full.txt.

# HTTP server

`render` returns an HTML fragment, not a document. Add the doctype and the charset, and send it with an error status:

```ts
import { createServer } from "node:http";
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
  production: process.env.NODE_ENV !== "development",
});

const renderErrorPage = (thrown: unknown): string => {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Error</title>
  </head>
  <body>${errorHtmlRenderer.render(error)}</body>
</html>`;
};

const handleRequest = async (url: string): Promise<string> => {
  throw new Error(`Nothing to show at ${url}`);
};

createServer(async (request, response) => {
  try {
    const body = await handleRequest(request.url ?? "/");
    response.end(body);
  } catch (error) {
    console.error(error);
    response.writeHead(500, { "content-type": "text/html; charset=utf-8" });
    response.end(renderErrorPage(error));
  }
}).listen(3000);
```

In a framework, call the same `renderErrorPage` from its error handler.

## Things to know

- **Create the renderer once.** It keeps no state between two errors.
- **Convert what is not an error.** Any value can be thrown. `render` throws on `null` and `undefined`, and shows the title "undefined" for a string.
- **Do not change the message of an error.** When it differs from the one in the stack, the frames are shown without their source code.
- **Files are read synchronously** on each call to `render`, once per file.

## Content Security Policy

The result uses inline styles, a `<style>` element and inline `onclick` handlers. With a policy that blocks them, such as `default-src 'self'`, the page has no style, the code of every frame is visible and the frame numbers do nothing. In development, send the error page without the policy, or with `'unsafe-inline'` for the styles and the scripts.

## Links to the files

Each frame links to `file://<path>?<line>:<column>`. Browsers refuse to open a `file:` link from a page served over HTTP. Set [`fileProtocol`](https://christophehurpeau.github.io/error-html/api.md#options) to open the file in your editor instead:

```ts
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
  fileProtocol: "vscode",
});
```

The links open files of the computer where the browser runs: the server must run there too.
