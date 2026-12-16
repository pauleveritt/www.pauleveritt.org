import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalScroll(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

test("Start Here guides fit the viewport and adapt to the screen", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(
    page.locator("head style").filter({ hasText: "@scope (.blades-content)" }),
  ).toHaveCount(0);
  const guides = page.getByRole("region", { name: "Start Here" });
  const guideLinks = guides.getByRole("link");
  await expect(guideLinks).toHaveCount(3);
  await expectNoHorizontalScroll(page);

  const cards = await guides.getByRole("listitem").evaluateAll((items) =>
    items.map((item) => {
      const { top, bottom, left, right } = item.getBoundingClientRect();
      return { top, bottom, left, right };
    }),
  );
  for (let index = 1; index < cards.length; index++) {
    const previous = cards[index - 1];
    const current = cards[index];
    if (isMobile) {
      expect(current.top).toBeGreaterThanOrEqual(previous.bottom - 1);
    } else {
      expect(Math.abs(current.top - previous.top)).toBeLessThanOrEqual(1);
      expect(current.left).toBeGreaterThanOrEqual(previous.right - 1);
    }
  }
  const navTargets = await page.getByRole("navigation").getByRole("link").evaluateAll(
    (links) => links.map((link) => {
      const { width, height } = link.getBoundingClientRect();
      return Math.min(width, height);
    }),
  );
  expect(navTargets.length).toBeGreaterThan(0);
  for (const target of navTargets) {
    expect(target).toBeGreaterThanOrEqual(44);
  }
});

test("the archive index and related links reflow", async ({ page, isMobile }) => {
  await page.goto("/blog/");
  const postList = page.getByRole("main").getByRole("list").first();
  const related = page.getByRole("region", { name: "More to explore" });
  await expect(related.getByRole("link", { name: "Restored articles" })).toBeVisible();
  await expectNoHorizontalScroll(page);

  const listBox = (await postList.boundingBox())!;
  const relatedBox = (await related.boundingBox())!;
  if (isMobile) {
    expect(relatedBox.y).toBeGreaterThanOrEqual(listBox.y + listBox.height - 1);
  } else {
    expect(relatedBox.x).toBeGreaterThanOrEqual(listBox.x + listBox.width - 1);
    expect(Math.abs(relatedBox.y - listBox.y)).toBeLessThanOrEqual(1);
  }
});

test("code can use more width without stretching article prose", async ({ page, isMobile }) => {
  await page.goto("/blog/til/css-counter/");
  const article = page.getByRole("article");
  await expect(article).toHaveClass(/\bblades-content\b/);
  await expect(article.getByRole("heading", { name: /Backstory/ })).toHaveCSS(
    "font-weight",
    "650",
  );
  await expect(
    article.getByRole("navigation", { name: "Post navigation" }),
  ).toBeVisible();
  await expect(article.locator(".post-metadata > li").first()).toHaveCSS(
    "list-style-type",
    "none",
  );
  const code = article.locator("pre").first();
  const paragraph = article.locator("p").first();
  await expect(code).toBeVisible();
  await expect(paragraph).toBeVisible();
  await expectNoHorizontalScroll(page);

  const codeBox = (await code.boundingBox())!;
  const paragraphBox = (await paragraph.boundingBox())!;
  if (isMobile) {
    expect(Math.abs(codeBox.width - paragraphBox.width)).toBeLessThanOrEqual(1);
  } else {
    expect(codeBox.width).toBeGreaterThan(paragraphBox.width);
    expect(paragraphBox.width).toBeGreaterThanOrEqual(600);
    expect(paragraphBox.width).toBeLessThanOrEqual(720);
  }

  // Exercise both modules without adding fixtures to the published post.
  await article.evaluate((element) => {
    element.style.setProperty("--pico-typography-spacing-vertical", "1.375rem");
    element.insertAdjacentHTML(
      "beforeend",
      "<section><p>Prose fixture.</p></section><table><tbody><tr><th scope='row'>Property</th><td>counter-reset</td></tr></tbody></table>",
    );
  });
  await expect(article.getByText("Prose fixture.")).toHaveCSS(
    "margin-bottom",
    "22px",
  );
  const table = article.getByRole("table");
  await expect(table).toHaveCSS("border-collapse", "collapse");
  await expect(table.getByRole("cell")).toHaveCSS("border-bottom-width", "1px");
  await expectNoHorizontalScroll(page);
});

test("blog posts use Blades content styles and restored articles keep their own styles", async ({ page }) => {
  await page.goto("/blog/firstpost/");
  await expect(page.getByRole("article")).toHaveClass(/\bblades-content\b/);
  await expect(page.getByRole("article")).toHaveCSS("--pico-font-weight", "400");

  await page.goto("/articles/pylyglot/hello_node/");
  await expect(page.getByRole("article")).not.toHaveClass(/\bblades-content\b/);
  await expectNoHorizontalScroll(page);
});

test("the keyboard skip link is visible on focus and moves focus to content", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  expect((await skipLink.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
