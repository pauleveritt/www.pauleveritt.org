import { BaseLayout } from "../components/BaseLayout";
import { PostItem, PostList } from "../components/PostList";

const guides = [
  {
    kind: "Course",
    title: "Spec-driven development",
    description: "Use a specification to plan, guide, and verify what a coding agent builds.",
    url: "https://www.deeplearning.ai/courses/spec-driven-development-with-coding-agents",
  },
  {
    kind: "Open project",
    title: "Run agents on your own hardware",
    description: "Explore Satyrn’s open model, training pipeline, and published evaluations for laptop-based agents.",
    url: "https://satyrn.ai/",
  },
  {
    kind: "Python",
    title: "Get to know template strings",
    description: "Read the proposal for t-strings, the Python 3.14 feature I co-authored.",
    url: "https://peps.python.org/pep-0750/",
  },
];

export type IndexPageData = {
  description: string;
  content: string;
  title: string;
  collections: {
    posts: PostItem[];
  };
};

export default class IndexPage {
  data() {
    return {
      eleventyNavigation: {
        key: "Home",
        order: 1,
      },
    };
  }

  render(data: IndexPageData) {
    const { posts } = data.collections;

    return (
      <BaseLayout wide>
        <section class="home-intro" aria-labelledby="home-title">
          <div class="intro-copy">
            <p class="eyebrow">Hi, I’m Paul Everitt</p>
            <h1 id="home-title">AI Our Way</h1>
            <p class="intro-description">
              I help developers build AI they can control. That means
              spec-driven coding agents that run on their own hardware,
              built with the open values of Python.
            </p>
            <div class="intro-actions">
              <a href="#start-here" class="button-link">Start here</a>
              <a href="/about/" class="text-link">About me</a>
            </div>
          </div>
          <img
            class="intro-portrait"
            src="/img/paul-everitt.webp"
            alt="Paul Everitt"
            width="420"
            height="420"
            loading="eager"
            eleventy:ignore=""
          />
        </section>

        <section class="home-section" aria-labelledby="start-here">
          <h2 id="start-here">Start Here</h2>
          <ul class="guide-grid">
            {guides.map(({ kind, title, description, url }) => (
              <li class="guide">
                <p class="eyebrow">{kind}</p>
                <h3><a href={url}>{title}</a></h3>
                <p class="guide-description">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        {posts.length > 0 && (
          <section class="home-section" aria-labelledby="recent-writing">
            <div class="section-heading">
              <h2 id="recent-writing">Recent writing</h2>
              <a href="/blog/" class="text-link">Browse the archive</a>
            </div>
            <PostList postItems={posts.slice(-3)} showDescriptions />
          </section>
        )}
      </BaseLayout>
    );
  }
}
