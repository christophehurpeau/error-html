---
title: API reference
description: createErrorHtmlRenderer, its options, and the methods of the renderer.
sources:
  - src/index.ts
---

# API reference

`error-html` has one export, `createErrorHtmlRenderer`. The types of the options and of the renderer are not exported: use `Parameters` and `ReturnType` to name them.

## `createErrorHtmlRenderer`

```ts no-check
createErrorHtmlRenderer(options?: RendererOptions): Renderer
```

```ts
import { createErrorHtmlRenderer } from "error-html";

type ErrorHtmlRenderer = ReturnType<typeof createErrorHtmlRenderer>;

const errorHtmlRenderer: ErrorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
  production: false,
});
```

### Options

| Option         | Type      | Default  | Description                                                                                                                                                                                                                                       |
| -------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appPath`      | `string`  | none     | Absolute path of the application. In the text of the frames, it is replaced with `APP`: `/srv/shop/src/cart.ts` becomes `APP/src/cart.ts`.                                                                                                        |
| `production`   | `boolean` | `false`  | Renders only the name and the message. See [Production](./production.md).                                                                                                                                                                         |
| `fileProtocol` | `string`  | `"file"` | Scheme of the links to the files, without `://`. `"vscode"` and `"vscode-insiders"` open the file at the line in VS Code, with `vscode://file/<path>:<line>:<column>`. For another scheme, the link is `<fileProtocol>://<path>?<line>:<column>`. |

## The renderer

### `render`

```ts no-check
render(error: Error): string
```

Returns the HTML of the error: a `<div>` to put [in a page](./http-server.md).

Call it as a method. Outside production it uses `this`, so a destructured `render` throws:

```ts
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer();

const toHtml = (error: Error): string => errorHtmlRenderer.render(error);
```

### `renderStack`

```ts no-check
renderStack(error: Error): string
```

Returns only the frames and their code, without the title, the message and the Source Stack. Put it in a `<pre>`. With `production: true`, it returns an empty string.

### Internal methods

`openLocalFile`, `replaceAppInFilePath`, `highlightLine`, `lines` and `line` are the steps of `renderStack`. They are on the renderer but not meant to be called: `lines` and `line` do not escape the text they receive.
