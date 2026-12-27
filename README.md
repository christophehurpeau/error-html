<h1 align="center">
  error-html
</h1>

<p align="center">
  render error stack in html
</p>

<p align="center">
  <a href="https://npmjs.org/package/error-html"><img src="https://img.shields.io/npm/v/error-html.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/error-html"><img src="https://img.shields.io/npm/dw/error-html.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/error-html"><img src="https://img.shields.io/node/v/error-html.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/error-html"><img src="https://img.shields.io/npm/types/error-html.svg?style=flat-square" alt="types"></a>
  <a href="https://codecov.io/gh/christophehurpeau/error-html"><img src="https://img.shields.io/codecov/c/github/christophehurpeau/error-html/main.svg?style=flat-square"></a>
  <a href="https://github.com/christophehurpeau/error-html/actions/workflows/reviewtools.yml"><img src="https://reviewtools.chapplications.com/api/badges/github/christophehurpeau/error-html/coverage.svg?project=error-html" alt="coverage"></a>
  <a href="https://github.com/christophehurpeau/error-html/actions/workflows/reviewtools.yml"><img src="https://reviewtools.chapplications.com/api/badges/github/christophehurpeau/error-html/size.svg?project=error-html" alt="bundle size"></a>
  <a href="https://christophehurpeau.github.io/error-html/"><img src="https://img.shields.io/website.svg?down_color=lightgrey&down_message=offline&up_color=blue&up_message=online&url=https%3A%2F%2Fchristophehurpeau.github.io%2Ferror-html%2F?style=flat-square"></a>
</p>

## Install

```sh
npm install error-html
```

## Usage

```ts
import { createErrorHtmlRenderer } from "error-html";

const errorHtmlRenderer = createErrorHtmlRenderer({
  appPath: process.cwd(),
  // the default output contains source code and file paths
  production: process.env.NODE_ENV !== "development",
});

const html = errorHtmlRenderer.render(new Error("Something failed"));
```

## Documentation

- [Introduction](https://christophehurpeau.github.io/error-html/)
- [HTTP server](https://christophehurpeau.github.io/error-html/http-server.html)
- [Production](https://christophehurpeau.github.io/error-html/production.html)
- [API reference](https://christophehurpeau.github.io/error-html/api.html)
