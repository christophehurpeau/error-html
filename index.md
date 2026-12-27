> For AI agents: the complete documentation index is available at https://christophehurpeau.github.io/error-html/llms.txt, the full documentation bundle is available at https://christophehurpeau.github.io/error-html/llms-full.txt.

# error-html

Renders a JavaScript error as HTML, with the source code around each stack frame. It is meant for the error page of a Node.js server in development.

![A TypeError with its message, the source code around the first stack frame, the list of frames, and the raw stack](/error-html/static/image/screenshot.12e42d006b.png)

## Install

```sh
npm install error-html
```

The package is ESM only and runs in Node.js only: it reads the source files from the disk.

## Example

```ts
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
});

const html = errorHtmlRenderer.render(new Error("Something failed"));
```

> By default the result contains source code and file paths. Read [Production](https://christophehurpeau.github.io/error-html/production.md) before you deploy a server that uses it.

## What is rendered

- The name and the message of the error.
- **Stack**: one line per frame, with a link to the file. When the file can be read, a click on the frame number shows or hides 4 lines of code on each side of the call, highlighted as JavaScript or TypeScript. The first frame is open.
- **Source Stack**: `error.stack`, unchanged.

Frames without a file on the disk (`node:` modules, native functions, `eval`) have no code. `error.cause` and the `errors` of an `AggregateError` are not rendered: render them separately if you need them.

The code comes from the file named in the stack. For a compiled or bundled application, run `node --enable-source-maps` to see the original files instead of the output.

## Next

- [HTTP server](https://christophehurpeau.github.io/error-html/http-server.md): send the error page from a server.
- [Production](https://christophehurpeau.github.io/error-html/production.md): what the result exposes, and how to hide it.
- [API reference](https://christophehurpeau.github.io/error-html/api.md): the options and the renderer.

## Related

- [react-error-html](https://npmjs.org/package/react-error-html), a React component built on error-html 0.3.
