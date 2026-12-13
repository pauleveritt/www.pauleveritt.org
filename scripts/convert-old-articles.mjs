// One-off: turn the built Sphinx pages of the old blog into Markdown.
//
//   git clone https://github.com/pauleveritt/pauleveritt.github.io /tmp/oldsite
//   node scripts/convert-old-articles.mjs /tmp/oldsite
//
// It reads the built HTML, where literalinclude directives are already filled
// in, and overwrites content/articles/.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { Window } from "happy-dom";
import TurndownService from "turndown";

const source = process.argv[2];
if (!source) throw new Error("Usage: convert-old-articles.mjs <old site clone>");
const out = "content/articles";
const images = join(out, "_images");

const series = [
  "intro", "hello_node", "package_json", "eslint", "npm_run", "modules",
  "webpack", "chrome_debugging", "mocha", "es6_imports", "pythonic_js",
  "jsdom", "todo_initial", "todo_tooling", "todo_tools", "todo_frontend",
  "todo_commonjs", "todo_commonjs_tdd", "todo_webpack", "todo_es6_imports",
  "todo_pythonic_js", "todo_tdd",
];
const posts = ["docker_intro", "pyrva-type-hinting", "type_hinting"];
const pages = ["pylyglot", ...series.map((s) => `pylyglot/${s}`), ...posts];

const git = (...args) =>
  execFileSync("git", ["-C", source, ...args], { encoding: "utf8" }).trim();

// Dates: the post directive where there is one, else the first commit.
function dateOf(page) {
  const slug = basename(page);
  const candidates = [
    `src/posts/${slug}/index.rst`,
    slug === "intro" ? "src/tutorials/polyglot/intro.rst" : `src/tutorials/polyglot/${slug}/index.rst`,
    slug === "pylyglot" ? "src/tutorials/polyglot/index.rst" : "",
    `_sources/articles/${page}/index.txt`,
    `articles/${page}/index.html`,
  ];
  for (const file of candidates) {
    if (!file || !existsSync(join(source, file))) continue;
    const post = readFileSync(join(source, file), "utf8").match(/\.\. post:: (.+)/);
    if (post) return new Date(`${post[1].trim()} UTC`).toISOString().slice(0, 10);
    const added = git("log", "--diff-filter=A", "--follow", "--format=%ad", "--date=short", "--", file);
    if (added) return added.split("\n").pop();
  }
  throw new Error(`No date for ${page}`);
}

const EXTENSIONS = { py: "python", js: "js", json: "json", html: "html", eslintrc: "json", babelrc: "json", sh: "bash" };
const LANGUAGES = { js: "js", javascript: "js", bash: "bash", html: "html", python: "python" };

function language(block) {
  const name = block.className.match(/highlight-(\w+)/)?.[1];
  if (LANGUAGES[name]) return LANGUAGES[name];
  const caption = block.closest(".literal-block-wrapper")?.querySelector(".caption-text")?.textContent;
  const extension = EXTENSIONS[caption?.trim().split(".").pop()];
  if (extension) return extension;
  // Sphinx's default highlighter was Python.
  return /^(from .+ import|import \w|def |class )/m.test(block.textContent) ? "python" : "";
}

function turndown() {
  const service = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
  service.addRule("code", {
    filter: (node) => node.nodeName === "PRE",
    replacement: (_, node) => {
      const lang = node.getAttribute("data-lang") ?? "";
      const code = node.textContent.replace(/\n+$/, "");
      const fence = code.includes("```") ? "~~~~" : "```";
      return `\n\n${fence}${lang}\n${code}\n${fence}\n\n`;
    },
  });
  service.keep(["table"]);
  // Prose that mentions a tag must not become real HTML.
  const escape = service.escape.bind(service);
  service.escape = (text) => escape(text).replace(/</g, "&lt;");
  return service;
}

const prose = (text) => text.replace(/\s+/g, " ").trim();

function convert(page) {
  const window = new Window();
  const doc = new window.DOMParser().parseFromString(
    readFileSync(join(source, "articles", page, "index.html"), "utf8"),
    "text/html",
  );
  // Three pages were built with the plainer Sphinx theme, which uses div.body.
  const root = doc.querySelector("section#content") ?? doc.querySelector("div.body");
  const title = prose(root.querySelector("h1").textContent.replace("¶", ""));
  root.querySelector("h1").remove();
  // The comments block is a heading followed by the Disqus embed, to the end.
  const comments = [...root.querySelectorAll("h2")].find((h) => prose(h.textContent) === "Comments");
  while (comments?.nextSibling) comments.nextSibling.remove();
  comments?.remove();
  root.querySelectorAll("a.headerlink, script, noscript, .linenos").forEach((n) => n.remove());

  for (const block of root.querySelectorAll('div[class^="highlight-"]')) {
    const pre = block.querySelector("td.code pre") ?? block.querySelector("pre");
    const plain = doc.createElement("pre");
    plain.setAttribute("data-lang", language(block));
    plain.textContent = pre.textContent;
    block.replaceWith(plain);
  }
  for (const caption of root.querySelectorAll(".code-block-caption")) {
    const p = doc.createElement("p");
    const em = doc.createElement("em");
    em.textContent = prose(caption.textContent);
    p.appendChild(em);
    caption.replaceWith(p);
  }
  // The first real paragraph, skipping notes, captions and "Source code" labels.
  const lead = [...root.querySelectorAll("p")]
    .filter((p) => !p.closest(".admonition, .code-block-caption"))
    .map((p) => prose(p.textContent))
    .find((text) => text.length > 60);
  const description = lead ?? `${title}, part of the Polyglot Python with PyCharm series.`;
  for (const note of root.querySelectorAll(".admonition")) {
    const quote = doc.createElement("blockquote");
    note.querySelector(".admonition-title")?.remove();
    quote.innerHTML = `<p><strong>Note</strong></p>${note.innerHTML}`;
    note.replaceWith(quote);
  }
  // The embedded videos are private on YouTube. Keep each id in a comment so
  // it can be embedded again if the video is made public.
  const videos = [...root.querySelectorAll("iframe")].map((frame, i) => {
    const marker = doc.createElement("p");
    marker.textContent = `VIDEOTAG${i}`;
    const id = frame.getAttribute("src").split("/").pop();
    frame.replaceWith(marker);
    return `_Video not currently available._ <!-- youtube: ${id} -->`;
  });

  const dir = join(out, page);
  const imageTags = [];
  for (const img of root.querySelectorAll("img")) {
    const name = basename(img.getAttribute("src"));
    mkdirSync(images, { recursive: true });
    copyFileSync(join(source, "_images", name), join(images, name));
    const alt = img.getAttribute("alt");
    const text = !alt || alt.includes("_images") ? name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ") : alt;
    // Raw HTML keeps the attributes the image plugin needs.
    const ignore = name.endsWith(".gif") ? " eleventy:ignore" : "";
    const marker = `IMAGETAG${imageTags.length}`;
    imageTags.push(`<img src="${relative(dir, join(images, name))}" alt="${text}"${ignore}>`);
    const holder = img.parentElement.matches("a.image-reference") ? img.parentElement : img;
    holder.replaceWith(doc.createTextNode(marker));
  }

  const date = dateOf(page);
  // Pass the node: happy-dom's innerHTML leaves "<" in text unescaped.
  let body = turndown().turndown(root);
  body = body.replace(/IMAGETAG(\d+)/g, (_, i) => imageTags[i]);
  body = body.replace(/VIDEOTAG(\d+)/g, (_, i) => videos[i]);
  body = body.replace(/You can\s+comment on the articles using Disqus and file/, "You can file");

  const front = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description.length > 160 ? `${description.slice(0, 157).replace(/\s+\S*$/, "")}...` : description)}`,
    `date: ${date}`,
    "templateEngineOverride: md",
    "---",
  ].join("\n");
  const note = `> Written in ${date.slice(0, 4)} and kept for reference. Tools and versions have changed since.`;

  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.md"), `${front}\n\n${note}\n\n${body}\n`);
  return { page, title, date };
}

const converted = pages.map(convert);

const list = (items) => items.map((p) => `- [${p.title}](${p.page}/)`).join("\n");
const bySlug = Object.fromEntries(converted.map((p) => [p.page, p]));
writeFileSync(
  join(out, "index.md"),
  `---
title: "Articles"
description: "Older articles on Python and web development, from 2015 and 2016."
date: ${bySlug.pylyglot.date}
templateEngineOverride: md
---

Older articles, kept for reference. For new writing, see the [archive](/blog/).

${list([bySlug.pylyglot, ...posts.map((p) => bySlug[p])])}
`,
);
console.log(`Converted ${converted.length} pages`);
