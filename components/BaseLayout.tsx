/*

The base for other layouts. Is never used directly, hence it does
not have `.11ty` in its name.

 */
import { html } from "jsx-async-runtime";
import { Header } from "./Header";
import {
  absoluteUrl,
  scriptJson,
  SiteMetadata,
  siteGraph,
  StructuredNode,
} from "./structuredData";

export type BaseLayoutThis = {
  description?: string;
  title?: string;
  eleventy: {
    generator: string;
  };
  metadata: SiteMetadata & {
    language: string;
  };
  page: {
    url: string;
  };
  htmlBaseUrl(url: string): string;
  useBundle: (content: string) => [string, (content: string) => void];
};

export type BaseLayoutProps = {
  children?: JSX.Children;
  content?: string;
  wide?: boolean;
  // "article" for posts; everything else is a "website" for Open Graph.
  ogType?: "article" | "website";
  // An extra schema.org node for this page, such as a BlogPosting.
  structuredData?: StructuredNode;
};

export function BaseLayout(
  this: BaseLayoutThis,
  { children, content, wide, ogType = "website", structuredData }: BaseLayoutProps,
) {
  const {
    description,
    title,
    eleventy,
    metadata,
    page,
    useBundle,
  } = this;

  const baseURL = this.htmlBaseUrl(page.url);
  const css = useBundle("css")[0];
  const currentBuildDate = new Date().toISOString();
  const canonical = absoluteUrl(page.url, metadata);
  const pageDescription = description || metadata.description;
  const image = absoluteUrl(metadata.image, metadata);

  return (
    <html lang={metadata.language}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content={pageDescription} />
        <title>{title ? `${title} - ${metadata.title}` : metadata.title}</title>
        <link rel="canonical" href={canonical} />
        <meta property="og:site_name" content={metadata.title} />
        <meta property="og:type" content={ogType} />
        <meta property="og:title" content={title || metadata.title} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {html(scriptJson(siteGraph(metadata, structuredData)))}
        </script>
        <link
          rel="alternate"
          href={`/feed/feed.xml`}
          type="application/atom+xml"
          title={metadata.title}
        />
        <link
          rel="alternate"
          href={`/feed/feed.json`}
          type="application/json"
          title={metadata.title}
        />
        <meta name="generator" content={eleventy.generator} />
        <link rel="stylesheet" href="/css/index.css" type="text/css" />
        {css && <style>{html(css)}</style>}
        <link rel="icon" href="/img/favicon.svg" />
      </head>
      <body>
        <a href="#skip" class="skip-link visually-hidden">
          Skip to main content
        </a>

        <Header />

        <main id="skip" class={wide ? "wide-layout" : undefined} tabindex={-1}>
          {content && html(content)}
          {children}
        </main>
        <footer>
          <div class="footer-inner">
            <a href="/about/" class="footer-author">Paul Everitt</a>
            <ul class="footer-links" aria-label="Follow Paul">
              <li><a href="https://github.com/pauleveritt">GitHub</a></li>
              <li><a href="https://fosstodon.org/@pauleveritt" rel="me">Mastodon</a></li>
              <li><a href="/feed/feed.xml">RSS</a></li>
            </ul>
          </div>
          <div style="display: none">
            This page {baseURL} was built on {currentBuildDate}
          </div>
        </footer>
      </body>
    </html>
  );
}

export const render = BaseLayout;
