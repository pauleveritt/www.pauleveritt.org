import { BaseLayout } from "../components/BaseLayout";
import { PostItem, PostList } from "../components/PostList";

export type BlogPageData = {
  collections: {
    posts: PostItem[];
  };
};

export default class BlogPage {
  data() {
    return {
      eleventyNavigation: {
        key: "Archive",
        order: 3,
      },
    };
  }

  render(data: BlogPageData) {
    const { posts } = data.collections;

    return (
      <BaseLayout wide>
        <h1>Archive</h1>
        <div class="archive-layout">
          <PostList postItems={posts} showDescriptions />
          <section class="archive-section" aria-labelledby="older-writing">
            <h2 id="older-writing">More to explore</h2>
            <ul class="archive-links">
              <li>
                <a href="/til/">Today I Learned</a>
                <p>Short notes from things I’ve tried.</p>
              </li>
              <li>
                <a href="/articles/">Restored articles</a>
                <p>Python, PyCharm, and web development tutorials from 2015–2016.</p>
              </li>
            </ul>
          </section>
        </div>
      </BaseLayout>
    );
  }
}
