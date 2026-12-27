# Changelog

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.7.1](https://github.com/christophehurpeau/error-html/compare/v0.7.0...v0.7.1) (2026-12-27)

### Bug Fixes

* do not read a file named in a message removed after the creation of the error ([#69](https://github.com/christophehurpeau/error-html/issues/69))
* show the paths of file URLs decoded, and match them with appPath ([#70](https://github.com/christophehurpeau/error-html/issues/70))

## [0.7.0](https://github.com/christophehurpeau/error-html/compare/v0.6.1...v0.7.0) (2026-12-27)

### ⚠ BREAKING CHANGES

* return nothing from renderStack in production mode ([#66](https://github.com/christophehurpeau/error-html/issues/66))

### Bug Fixes

* close the first div of the rendered error ([#63](https://github.com/christophehurpeau/error-html/issues/63))
* match whole directories with appPath and keep the name of node modules ([#64](https://github.com/christophehurpeau/error-html/issues/64))
* open the file at its line in VS Code with fileProtocol vscode ([#67](https://github.com/christophehurpeau/error-html/issues/67))
* render any thrown value, with or without this ([#65](https://github.com/christophehurpeau/error-html/issues/65))
* return nothing from renderStack in production mode ([#66](https://github.com/christophehurpeau/error-html/issues/66))

## [0.6.1](https://github.com/christophehurpeau/error-html/compare/v0.6.0...v0.6.1) (2026-12-27)

### Bug Fixes

* escape the frames and the name, and never read a file named in the message ([#61](https://github.com/christophehurpeau/error-html/issues/61))

## [0.6.0](https://github.com/christophehurpeau/error-html/compare/v0.5.1...v0.6.0) (2026-12-25)

### ⚠ BREAKING CHANGES

* **deps:** drop Node 22, engines.node is now ^24.24.0 || >=26.15.0

### Bug Fixes

* **deps:** refresh parse5 ([#57](https://github.com/christophehurpeau/error-html/issues/57))

### Miscellaneous Chores

* **deps:** update @pob/root to 30.0.0 ([#58](https://github.com/christophehurpeau/error-html/issues/58))

## [0.5.1](https://github.com/christophehurpeau/error-html/compare/v0.5.0...v0.5.1) (2026-12-25)

### Bug Fixes

* **deps:** refresh es-toolkit ([#55](https://github.com/christophehurpeau/error-html/issues/55))

## [0.5.0](https://github.com/christophehurpeau/error-html/compare/v0.4.1...v0.5.0) (2026-12-20)

### Features

* **deps:** update dependency highlight.js to ^11.12.0 ([#9](https://github.com/christophehurpeau/error-html/issues/9))
* **deps:** update dependency highlight.js to ^11.13.0 ([#51](https://github.com/christophehurpeau/error-html/issues/51))

### Bug Fixes

* **deps:** refresh minimatch and cross-spawn in lockfile ([#42](https://github.com/christophehurpeau/error-html/issues/42))
* **deps:** update brace-expansion to patched versions ([#18](https://github.com/christophehurpeau/error-html/issues/18))
* **deps:** update handlebars to 4.7.10 ([#20](https://github.com/christophehurpeau/error-html/issues/20))
* **deps:** update markdown-it to 14.3.2 ([#19](https://github.com/christophehurpeau/error-html/issues/19))
* **deps:** update markdown-it to 14.3.3 ([#28](https://github.com/christophehurpeau/error-html/issues/28))

## [0.4.1](https://github.com/christophehurpeau/error-html/compare/v0.4.0...v0.4.1) (2026-07-14)

Note: no notable changes


## [0.4.0](https://github.com/christophehurpeau/error-html/compare/v0.3.5...v0.4.0) (2026-07-14)

### ⚠ BREAKING CHANGES

* use newer dependencies, drop browser support, require node 22

### Features

* use newer dependencies, drop browser support, require node 22

<a name="0.3.5"></a>
## [0.3.5](https://github.com/christophehurpeau/error-html/compare/v0.3.4...v0.3.5) (2018-05-14)


### Bug Fixes

* options.appPath and add missing options in typings ([6bf5f30](https://github.com/christophehurpeau/error-html/commit/6bf5f30))


<a name="0.3.4"></a>
## [0.3.4](https://github.com/christophehurpeau/error-html/compare/v0.3.3...v0.3.4) (2018-05-12)


<a name="0.3.3"></a>
## [0.3.3](https://github.com/christophehurpeau/error-html/compare/v0.3.2...v0.3.3) (2018-05-12)


<a name="0.3.2"></a>
## [0.3.2](https://github.com/christophehurpeau/error-html/compare/v0.3.1...v0.3.2) (2018-03-04)


### Bug Fixes

* revert "source-map" to "^0.5.6" ([d161f34](https://github.com/christophehurpeau/error-html/commit/d161f34))


<a name="0.3.1"></a>
## [0.3.1](https://github.com/christophehurpeau/error-html/compare/v0.3.0...v0.3.1) (2018-03-04)


<a name="0.3.0"></a>
# [0.3.0](https://github.com/christophehurpeau/error-html/compare/v0.2.2...v0.3.0) (2017-07-26)


### Features

* remove console.log and improve styling ([fca2e74](https://github.com/christophehurpeau/error-html/commit/fca2e74))


<a name="0.2.2"></a>
## [0.2.2](https://github.com/christophehurpeau/error-html/compare/v0.2.1...v0.2.2) (2017-04-01)


<a name="0.2.1"></a>
## [0.2.1](https://github.com/christophehurpeau/error-html/compare/v0.2.0...v0.2.1) (2017-03-15)


<a name="0.2.0"></a>
# [0.2.0](https://github.com/christophehurpeau/error-html/compare/v0.1.0...v0.2.0) (2017-03-15)


### Features

* replace stack-trace by error-stack-parser ([2663cc0](https://github.com/christophehurpeau/error-html/commit/2663cc0))
* support browser sourcemaps ([99afd1c](https://github.com/christophehurpeau/error-html/commit/99afd1c))


<a name="0.1.0"></a>
# 0.1.0 (2017-03-07)


### Features

* first commit ([d68e265](https://github.com/christophehurpeau/error-html/commit/d68e265))
