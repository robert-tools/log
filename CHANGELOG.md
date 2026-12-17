# Changelog

## 1.2.0

### 🗃️ API changes

- add `overwrite` option to control overwriting previous log lines

### ⚠️ dependencies

- add external dev dependency `@xterm/headless` to emulate the terminal in tests

## 1.1.0

### 🐛 Bugfix

- calculate necessary spaces for log type based on string length and total length

### 🗃️ API changes

- add `autoPad` option to control automatic padding of log types

## 1.0.1

### 🗃️ API changes

- add shortcuts like `green`, `yellow`, `red`, `white`, `blue`, `magenta`, `cyan`

### ⚙️ chore

add missing features:

- add changelog, markdownlint
- add task templates

## 1.0.0

### ⚙️ chore

- setup project

### 🗃️ API changes

- add `LOG`, `_LOG` functions for logging with colorized output
- add `colorize()`
