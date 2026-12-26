import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  Play,
  X,
} from "lucide-react";
import Platform from "../platform";
import PostBody from "../post-body";

const links = {
  GitHub: "github.com/rweritz",
  LinkedIn: "linkedin.com/in/rweritz",
  YouTube: "youtube.com/@rweritz",
  X: "x.com/rweritz",
};
const videos = [
  [
    "backstage-dotnet-template",
    "Run Backstage locally and create a service template",
    "VIzrTpOHh9w",
  ],
  [
    "secure-dotnet-docker",
    "Create a small and secure .NET 6 Web API Docker image",
    "jHGv6joW2wQ",
  ],
  [
    "distributed-lock",
    "Use a distributed lock in a .NET application",
    "5YtAUk7k9bY",
  ],
];

function postsByDate() {
  const dir = path.join(process.cwd(), "src/content/blog");
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(
        fs.readFileSync(path.join(dir, file), "utf8"),
      );
      return { ...data, content: content.replace(/\r\n/g, "\n") };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Both views can open the same content. The prefix determines the return path.
function routes() {
  const posts = postsByDate();
  const pages = [
    { section: "blog", title: "Blog", posts },
    ...posts.map((post) => ({
      section: "blog",
      slug: post.slug,
      title: post.title,
      post,
    })),
    { section: "videos", title: "Videos" },
    ...videos.map((video) => ({
      section: "videos",
      slug: video[0],
      title: video[1],
      video,
    })),
    { section: "connect", title: "Connect" },
  ];
  return [
    { path: [], title: "Home" },
    { path: ["star-map"], title: "Star Map" },
    ...["", "/star-map"].flatMap((base) =>
      pages.map((page) => ({
        ...page,
        base,
        path: [base.slice(1), page.section, page.slug].filter(Boolean),
      })),
    ),
  ];
}

export const dynamicParams = false;
export function generateStaticParams() {
  return routes().map(({ path }) => ({ path }));
}

async function resolvePage(params) {
  const { path = [] } = await params;
  const page = routes().find((page) => page.path.join("/") === path.join("/"));
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }) {
  const { title, post, base } = await resolvePage(params);
  return {
    title,
    ...(post && { description: post.excerpt, keywords: post.tags }),
    ...(base && { robots: { index: false } }),
  };
}

function Home() {
  return (
    <section className="hero">
      <div className="handle">
        <img src="/about.jpg" alt="Rüdiger" />
        @rweritz
      </div>
      <h1>
        Hey, I’m
        <br />
        <span>Rüdiger.</span>
      </h1>
      <p>
        A tech enthusiast exploring .NET, cloud, and AI.
        <br />I build things and share what I learn.
      </p>
      <div className="actions">
        <Link href="/blog">
          <BookOpen />
          Read blog
        </Link>
        <Link href="/connect">
          Connect
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

function Blog({ posts, base }) {
  return posts.map(({ date, slug, title, excerpt, tags }) => (
    <Link key={slug} href={base + "/blog/" + slug} className="entry">
      <div>
        <small>
          <time dateTime={date}>{date}</time> &nbsp; / &nbsp; {tags.join(" · ")}
        </small>
        <h2>{title}</h2>
        <p>{excerpt}</p>
      </div>
      <ArrowRight />
    </Link>
  ));
}

function Videos({ videos, base }) {
  return videos.map(([image, title, id]) => (
    <Link key={id} href={base + "/videos/" + image} className="entry video">
      <div className="thumbnail">
        <img src={"/" + image + ".webp"} alt="" />
        <Play fill="currentColor" />
      </div>
      <h2>{title}</h2>
      <ArrowRight />
    </Link>
  ));
}

function Player({ video: [, title, id] }) {
  return (
    <div className="player">
      <iframe
        title={title}
        src={"https://www.youtube-nocookie.com/embed/" + id}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <h1>{title}</h1>
      <a href={"https://youtu.be/" + id}>
        Watch on YouTube <ArrowUpRight />
      </a>
    </div>
  );
}

function Connect({ links }) {
  return (
    <>
      <div className="handle">
        <img src="/about.jpg" alt="" />
        Rüdiger · @rweritz
      </div>
      {Object.entries(links).map(([name, url]) => (
        <a key={name} href={"https://" + url} className="entry social">
          <h2>
            <Platform name={name} />
          </h2>
          <span className="social-url">{url}</span>
          <ArrowUpRight />
        </a>
      ))}
    </>
  );
}

export default async function Page({ params }) {
  const { path, section, base, posts, post, video, title } =
    await resolvePage(params);
  if (!path.length) return <Home />;
  if (!section) return <h1 className="sr-only">Star Map</h1>;

  const back = post || video ? base + "/" + section : base || "/";
  const label = post
    ? "All posts"
    : video
      ? "All videos"
      : base
        ? "Star Map"
        : "Universe";
  return (
    <section className="reader" tabIndex={-1} aria-label={section}>
      <div className="reader-bar">
        <Link href={back}>
          <ChevronLeft /> {label}
        </Link>
        <Link href={base || "/"} aria-label="Close">
          <X />
        </Link>
      </div>
      {post ? (
        <article>
          <small>
            <time dateTime={post.date}>{post.date}</time> &nbsp; / &nbsp;{" "}
            {post.tags.join(" · ")}
          </small>
          <PostBody>{post.content}</PostBody>
        </article>
      ) : video ? (
        <Player video={video} />
      ) : (
        <div className="index">
          <h1>{title}</h1>
          {section === "blog" && <Blog posts={posts} base={base} />}
          {section === "videos" && <Videos videos={videos} base={base} />}
          {section === "connect" && <Connect links={links} />}
        </div>
      )}
    </section>
  );
}
