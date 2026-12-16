// @vitest-environment node

import { expect, test } from "vitest";
import { generateSite, getEleventyDoc } from "./helpers";

test("Generates an 11ty site", async () => {
  const results = await generateSite();
  expect(results["/"]).toBeTruthy();
});

test("Gets a document", async () => {
  const results = await generateSite();
  const document = getEleventyDoc(results, "/");
  expect(document.body.outerHTML).toContain("<body");
});

test("Generates prefixed navigation and feed links", async () => {
  const prefix = "/eleventy-base-blog";
  const results = await generateSite(`${prefix}/`);
  const document = getEleventyDoc(results, "/til/");

  expect(
    document.querySelector('nav a[aria-current="page"]')?.getAttribute("href"),
  ).toBe(`${prefix}/til/`);
  expect(results["/feed/feed.xml"]).toContain(`${prefix}/feed/feed.xml`);
  expect(JSON.parse(results["/feed/feed.json"]).feed_url).toBe(
    `https://www.pauleveritt.org${prefix}/feed/feed.json`,
  );
});
