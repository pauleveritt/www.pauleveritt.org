import { BaseLayout } from "../../components/BaseLayout";
import { readFileSync } from "fs";
import { html } from "jsx-async-runtime";
import { DateTime } from "luxon";
import { readableDate } from "../../components/PostListItem";
import { CollectionItem } from "../../components/commonTypes";
import { TagList } from "../../components/TagList";
import {
  absoluteUrl,
  personId,
  SiteMetadata,
} from "../../components/structuredData";

export type PostLayoutThis = {
  getPreviousCollectionItem: (posts: CollectionItem[]) => CollectionItem;
  getNextCollectionItem: (posts: CollectionItem[]) => CollectionItem;
  slugify: (url: string) => string;
  css: (content: string, bucket: string | null, url: string) => void;
};

export type PostLayoutData = {
  collections: {
    posts: CollectionItem[];
  };
  content: string;
  blades?: boolean;
  date: string;
  description?: string;
  metadata: SiteMetadata;
  tags: string[];
  title: string;
  page: {
    url: string;
  };
};

export default class PostLayout {
  data() {
    return {
      // title: "Post XXX",
    };
  }

  render(this: PostLayoutThis, data: PostLayoutData) {
    const { blades, collections, content, date, description, metadata, tags, title, page } =
      data;
    if (/<(?:pre|code)\b[^>]*\sclass=["'][^"']*\blanguage-/i.test(content)) {
      this.css(
        readFileSync("node_modules/prismjs/themes/prism-okaidia.css", "utf8"),
        null,
        page.url,
      );
    }
    if (/<(?:pre|code)\b[^>]*\sclass=["'][^"']*\blanguage-diff\b/i.test(content)) {
      this.css(readFileSync("public/css/prism-diff.css", "utf8"), null, page.url);
    }
    if (blades) {
      const contentModules = "node_modules/@sveti/blades/css/layered/content";
      const styles = [
        `${contentModules}/typography.css`,
        `${contentModules}/table.css`,
        "_includes/layouts/blades-content.css",
      ].map((file) => readFileSync(file, "utf8"));
      this.css(
        `@scope (.blades-content) to (:scope > :is(header, nav)) {\n${styles.join("\n")}\n}`,
        null,
        page.url,
      );
    }

    const thisDate = new Date(date);
    const dt = DateTime.fromJSDate(thisDate, { zone: "utc" }).toFormat(
      "yyyy-LL-dd",
    );
    const rd = readableDate(thisDate, "LLLL yyyy");

    const { posts } = collections;
    const previousPost = this.getPreviousCollectionItem.call(data, posts);
    const nextPost = this.getNextCollectionItem.call(data, posts);

    const url = absoluteUrl(page.url, metadata);
    const blogPosting = {
      "@type": "BlogPosting",
      "@id": `${url}#post`,
      headline: title,
      description: description || metadata.description,
      datePublished: dt,
      url,
      mainEntityOfPage: url,
      image: absoluteUrl(metadata.image, metadata),
      author: { "@id": personId(metadata) },
    };

    return (
      <BaseLayout wide ogType="article" structuredData={blogPosting}>
        <article
          aria-labelledby="post-title"
          class={blades ? "post blades-content" : "post"}
        >
          <header>
            <h1 id="post-title">{title}</h1>
            <ul class="post-metadata">
              <li>
                <time dateTime={dt}>{rd}</time>
              </li>
              <TagList tags={tags} />
            </ul>
          </header>
          {html(content)}
          {(nextPost || previousPost) && (
            <nav aria-label="Post navigation">
              <ul class="links-nextprev">
                {previousPost && (
                  <li>
                    Previous:{" "}
                    <a href={previousPost.page.url}>{previousPost.data.title}</a>
                  </li>
                )}
                {nextPost && (
                  <li>
                    Next: <a href={nextPost.page.url}>{nextPost.data.title}</a>
                  </li>
                )}
              </ul>
            </nav>
          )}
        </article>
      </BaseLayout>
    );
  }
}
