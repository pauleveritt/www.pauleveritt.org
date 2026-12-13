/*

Schema.org JSON-LD for the site. Every page gets the WebSite and Person
nodes; a layout can add one more node, such as a BlogPosting.

 */

export type SiteMetadata = {
  title: string;
  url: string;
  description: string;
  image: string;
  author: {
    name: string;
    url: string;
    jobTitle: string;
    worksFor: string;
    sameAs: string[];
  };
};

export type StructuredNode = Record<string, unknown>;

export const absoluteUrl = (path: string, metadata: SiteMetadata) =>
  new URL(path, metadata.url).href;

export const personId = (metadata: SiteMetadata) =>
  absoluteUrl("/#person", metadata);

export function siteGraph(metadata: SiteMetadata, extra?: StructuredNode) {
  const { author } = metadata;
  const nodes: StructuredNode[] = [
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website", metadata),
      url: metadata.url,
      name: metadata.title,
      description: metadata.description,
      author: { "@id": personId(metadata) },
    },
    {
      "@type": "Person",
      "@id": personId(metadata),
      name: author.name,
      url: author.url,
      jobTitle: author.jobTitle,
      worksFor: { "@type": "Organization", name: author.worksFor },
      sameAs: author.sameAs,
    },
  ];
  if (extra) nodes.push(extra);
  return { "@context": "https://schema.org", "@graph": nodes };
}

// JSON for a <script> element: "<" is escaped so no text can close the tag.
export const scriptJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");
