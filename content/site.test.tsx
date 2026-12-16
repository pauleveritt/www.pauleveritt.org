// @vitest-environment node

import { beforeAll, expect, test } from "vitest";
import { within } from "@testing-library/dom";
import { EleventyPages, generateSite, getEleventyDoc } from "../src/helpers";

let siteResults: EleventyPages = {};

beforeAll(async () => {
  siteResults = await generateSite();
});

test("Site renders", () => {
  const document = getEleventyDoc(siteResults, "/");
  const screen = within(document.body);
  expect(
    screen.getByRole("heading", { level: 1, name: "AI Our Way" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Start here" }).getAttribute("href"),
  ).toBe("#start-here");
  const guides = within(screen.getByRole("region", { name: "Start Here" }));
  expect(guides.getAllByRole("link")).toHaveLength(3);
  expect(
    guides.getByRole("link", { name: "Run agents on your own hardware" }).getAttribute("href"),
  ).toBe("https://satyrn.ai/");
  expect(
    screen.getByRole("link", { name: "Browse the archive" }).getAttribute("href"),
  ).toBe("/blog/");
  expect(screen.getByText("It's like a CSS variable, but different!")).toBeTruthy();
});

test("Home page", () => {
  const document = getEleventyDoc(siteResults, "/til/");
  const screen = within(document.body);
  expect(screen.getByText(`Latest Post in "Today I Learned"`)).toBeTruthy();
  expect(document.head.innerHTML).toContain(".postlist {");
});

test("Today I Learned template renders", () => {
  const document = getEleventyDoc(siteResults, "/til/");
  const screen = within(document.body);
  expect(screen.getByText(`Latest Post in "Today I Learned"`)).toBeTruthy();
  expect(document.head.innerHTML).toContain(".postlist {");
});

test("Tags template renders", () => {
  const document = getEleventyDoc(siteResults, "/tags/");
  const screen = within(document.body);
  expect(screen.getByText("Tags")).toBeTruthy();
  expect(screen.getByText("first")).toBeTruthy();
  expect(document.head.innerHTML).not.toContain(".postlist {");
});

test("Single tag template renders", () => {
  const document = getEleventyDoc(siteResults, "/tags/first/");
  const screen = within(document.body);
  expect(screen.getByText(`Tagged "first"`)).toBeTruthy();
  expect(screen.getByText(`Time to start blogging again`)).toBeTruthy();
  expect(screen.getByText(`all tags`)).toBeTruthy();
});

test("Blog template renders", () => {
  const document = getEleventyDoc(siteResults, "/blog/");
  const screen = within(document.body);
  expect(screen.getAllByText("Archive").length).toEqual(2);
  expect(screen.getAllByText("Time to start blogging again")).toBeTruthy();
  expect(screen.getAllByText("July 2024")).toBeTruthy();
  expect(screen.getAllByText("Manage Numbering with CSS Counters")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Restored articles" }).getAttribute("href"),
  ).toBe("/articles/");
});

test("About page describes current work", () => {
  const document = getEleventyDoc(siteResults, "/about/");
  const text = document.body.textContent;
  expect(text).toContain("Python Developer Advocate at JetBrains");
  expect(text).toContain("AI Our Way");
  expect(text).toContain("PEP 750");
  expect(text).toContain("Zope Corporation");
  expect(document.head.innerHTML).toContain("build AI they control");
});
