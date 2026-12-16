// @vitest-environment node

import { readFileSync } from "fs";
import { beforeAll, describe, expect, test } from "vitest";
import { EleventyPages, generateSite } from "../src/helpers";

let site: EleventyPages = {};

beforeAll(async () => {
  site = await generateSite();
});

const slugs = [
  "intro", "hello_node", "package_json", "eslint", "npm_run", "modules",
  "webpack", "chrome_debugging", "mocha", "es6_imports", "pythonic_js",
  "jsdom", "todo_initial", "todo_tooling", "todo_tools", "todo_frontend",
  "todo_commonjs", "todo_commonjs_tdd", "todo_webpack", "todo_es6_imports",
  "todo_pythonic_js", "todo_tdd",
];

const restored = [
  "/articles/",
  "/articles/pylyglot/",
  "/articles/docker_intro/",
  "/articles/type_hinting/",
  "/articles/pyrva-type-hinting/",
  ...slugs.map((slug) => `/articles/pylyglot/${slug}/`),
];

test.each(restored)("restores %s", (url) => {
  expect(site[url]).toBeDefined();
});

test("old articles stay out of the home page and feed", () => {
  expect(site["/"]).toContain("Latest 2 Posts");
  expect(site["/"]).not.toContain("/articles/");
  expect(site["/feed/feed.xml"]).not.toContain("/articles/");
});

test("code samples keep their language", () => {
  expect(site["/articles/pylyglot/es6_imports/"]).toContain("language-js");
});

test("no private videos are embedded", () => {
  for (const url of restored) {
    expect(site[url], url).not.toContain("<iframe");
  }
});

describe("redirects", () => {
  const rules = () =>
    readFileSync("public/_redirects", "utf8")
      .split("\n")
      .filter((line) => line.trim() && !line.startsWith("#"))
      .map((line) => line.trim().split(/\s+/));

  test("every rule is permanent and lands on a real page", () => {
    for (const [from, to, status] of rules()) {
      expect(status, from).toBe("301");
      if (!to.includes(":splat")) {
        expect(site[to], `${from} -> ${to}`).toBeDefined();
      }
    }
  });

  test.each([
    "/pylyglot/webpack/", "/modules/", "/pythonic_js/", "/polyglot/",
    "/productive/", "/angular-dexie-todo/", "/blog/atom.xml",
  ])("covers %s", (url) => {
    const covered = rules().some(([from]) =>
      from.endsWith("*") ? url.startsWith(from.slice(0, -1)) : from === url,
    );
    expect(covered).toBe(true);
  });
});
