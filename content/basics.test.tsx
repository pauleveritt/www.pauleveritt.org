// @vitest-environment node

import { existsSync, readFileSync } from "fs";
import { beforeAll, expect, test } from "vitest";
import { Window } from "happy-dom";
import { EleventyPages, generateSite } from "../src/helpers";

let site: EleventyPages = {};

// Parse without fetching the stylesheet, which no server is serving.
const window = new Window({ settings: { disableCSSFileLoading: true } });

beforeAll(async () => {
  site = await generateSite();
});

const head = (url: string) => {
  const html = site[url];
  if (!html) throw new Error(`No page at ${url}`);
  return new window.DOMParser().parseFromString(
    html,
    "text/html",
  ) as unknown as Document;
};

const meta = (doc: Document, property: string) =>
  doc.querySelector(`meta[property="${property}"], meta[name="${property}"]`)
    ?.getAttribute("content");

const jsonLd = (url: string) => {
  const match = site[url].match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  );
  if (!match) throw new Error(`No JSON-LD on ${url}`);
  expect(match[1]).not.toContain("<");
  return JSON.parse(match[1]);
};

const nodes = (url: string) => jsonLd(url)["@graph"] as Record<string, any>[];

test("site title names Paul and the brand", () => {
  expect(head("/").title).toBe("Paul Everitt: AI Our Way");
  expect(head("/about/").title).toBe("About Me - Paul Everitt: AI Our Way");
});

test("site description is about AI engineering", () => {
  expect(meta(head("/"), "description")).toContain("AI engineering");
});

test("header links to the feed", () => {
  const link = head("/").querySelector('header a[href="/feed/feed.xml"]');
  expect(link?.textContent).toBe("Feed");
});

test("every page has a canonical URL on www", () => {
  for (const url of ["/", "/about/", "/blog/firstpost/", "/articles/pylyglot/"]) {
    const canonical = head(url).querySelector('link[rel="canonical"]');
    expect(canonical?.getAttribute("href"), url).toBe(
      `https://www.pauleveritt.org${url}`,
    );
  }
});

test("social tags describe the page", () => {
  const doc = head("/blog/firstpost/");
  expect(meta(doc, "og:title")).toBe("Time to start blogging again");
  expect(meta(doc, "og:description")).toBe("It's been a while.");
  expect(meta(doc, "og:type")).toBe("article");
  expect(meta(doc, "og:url")).toBe("https://www.pauleveritt.org/blog/firstpost/");
  expect(meta(doc, "twitter:card")).toBe("summary_large_image");
  expect(meta(head("/"), "og:type")).toBe("website");
});

test("the default social image exists", () => {
  const image = meta(head("/"), "og:image");
  expect(image).toBe("https://www.pauleveritt.org/img/og-default.png");
  expect(existsSync("public/img/og-default.png")).toBe(true);
});

test("Person structured data links every profile", () => {
  const person = nodes("/about/").find((n) => n["@type"] === "Person");
  expect(person?.name).toBe("Paul Everitt");
  expect(person?.sameAs).toContain("https://github.com/pauleveritt");
  expect(person?.sameAs).toContain("https://fosstodon.org/@pauleveritt");
  const profile = head("/").querySelector('footer a[rel="me"]');
  expect(profile?.getAttribute("href")).toBe("https://fosstodon.org/@pauleveritt");
  expect(profile?.textContent).toBe("Mastodon");
});

test("posts carry BlogPosting structured data", () => {
  const post = nodes("/blog/firstpost/").find((n) => n["@type"] === "BlogPosting");
  expect(post?.headline).toBe("Time to start blogging again");
  expect(post?.datePublished).toBe("2024-07-12");
  expect(post?.author).toEqual({ "@id": "https://www.pauleveritt.org/#person" });
  expect(nodes("/").some((n) => n["@type"] === "BlogPosting")).toBe(false);
});

test("robots.txt points at the sitemap", () => {
  expect(readFileSync("public/robots.txt", "utf8")).toContain(
    "Sitemap: https://www.pauleveritt.org/sitemap.xml",
  );
});

test("sitemap leaves out the duplicate tags page", () => {
  expect(site["/sitemap.xml"]).not.toContain("/tags2/");
  expect(site["/sitemap.xml"]).toContain("/articles/pylyglot/");
});

test("feed has a valid xml:base", () => {
  expect(site["/feed/feed.xml"]).toContain('xml:base="https://www.pauleveritt.org/"');
});
