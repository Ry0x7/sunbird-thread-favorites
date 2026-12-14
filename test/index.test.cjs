"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const INDEX_URL =
  "https://raw.githubusercontent.com/Ry0x7/sunbird-thread-favorites/main/index.json";

const index = JSON.parse(fs.readFileSync(path.join(ROOT, "index.json"), "utf8"));
const entry = index[0];

test("index is a JSON array Sunbird can parse as a plugin index", () => {
  assert.ok(Array.isArray(index));
  assert.equal(index.length, 1);
  assert.match(entry.name, /^[a-zA-Z0-9_-]{1,64}$/);
  assert.equal(typeof entry.description, "string");
  assert.ok(entry.description.length > 0);
  assert.equal(entry.format, undefined, "a JS bundle needs no format field");
  assert.equal(entry.warning, undefined);
});

test("a README or repo page is not a valid index (the original failure)", () => {
  assert.throws(() => JSON.parse(fs.readFileSync(path.join(ROOT, "README.md"), "utf8")));
  assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(ROOT, "index.json"), "utf8")));
});

test("entry URL resolves against the index to a real plugin file", () => {
  const resolved = new URL(entry.url, INDEX_URL).href;
  assert.equal(
    resolved,
    "https://raw.githubusercontent.com/Ry0x7/sunbird-thread-favorites/main/plugin/thread-favorites.js"
  );
  assert.ok(resolved.startsWith("https://"));
  assert.ok(fs.existsSync(path.join(ROOT, entry.url)), "plugin file must exist beside the index");
});

test("indexed file is the JS plugin with matching metadata", () => {
  const source = fs.readFileSync(path.join(ROOT, entry.url), "utf8");
  assert.match(source, /^\/\/ @description /);
  assert.match(source, /^\/\/ @permissions discord gateway$/m);
  const version = source.match(/^\/\/ @version (\S+)/m)[1];
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(version, pkg.version);
});
