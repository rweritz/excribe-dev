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
    <section className="pt-10.5 pb-12.5 pl-[4vw] compact:pl-0 phone:pt-[calc(var(--orbit)*2+57px)] phone:pb-3.5 phone:text-center short:py-4 phone:short:pt-[calc(var(--orbit)*2+57px)]">
      <div className="handle phone:justify-center">
        <img className="short:size-8" src="/about.jpg" alt="Rüdiger" />
        @rweritz
      </div>
      <h1 className="my-6 text-[clamp(72px,min(8.4vw,14vh),142px)] leading-[0.98] tracking-[-0.075em] tablet:text-[8.5vw] phone:my-3.5 phone:text-[clamp(48px,14vw,72px)] short:my-3 short:text-[12svh]">
        Hey, I’m
        <br />
        <span className="hero-name">Rüdiger.</span>
      </h1>
      <p className="text-[clamp(17px,1.35vw,22px)] leading-[1.6] text-muted compact:max-w-[44vw] tablet:text-[16px] phone:max-w-none phone:text-[15px] short:text-[15px]">
        A tech enthusiast exploring .NET, cloud, and AI.
        <br />I build things and share what I learn.
      </p>
      <div className="mt-8.5 flex items-center gap-[15px] tablet:gap-2 phone:mt-5 phone:justify-center short:mt-3">
        <Link
          className="control action border-action-edge bg-action text-white shadow-action hover:bg-action-hover"
          href="/blog"
        >
          <BookOpen />
          Read blog
        </Link>
        <Link className="control action" href="/connect">
          Connect
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

function Blog({ posts, base }) {
  return posts.map(({ date, slug, title, excerpt, tags }) => (
    <Link
      key={slug}
      href={base + "/blog/" + slug}
      className="entry py-[clamp(22px,3.5svh,42px)]"
    >
      <div>
        <small>
          <time dateTime={date}>{date}</time> &nbsp; / &nbsp; {tags.join(" · ")}
        </small>
        <h2 className="my-3">{title}</h2>
        <p className="text-copy text-muted phone:text-[15px]">{excerpt}</p>
      </div>
      <ArrowRight className="phone:hidden" />
    </Link>
  ));
}

function Videos({ videos, base }) {
  return videos.map(([image, title, id]) => (
    <Link
      key={id}
      href={base + "/videos/" + image}
      className="entry video py-[2.5svh] phone:flex-col phone:items-start phone:gap-3.5"
    >
      <div className="relative w-[28%] max-w-[235px] flex-none phone:w-full phone:max-w-none">
        <img
          className="aspect-video w-full rounded-[10px] object-cover"
          src={"/" + image + ".webp"}
          alt=""
        />
        <Play
          className="absolute inset-0 m-auto size-10.5 rounded-full bg-[#080b21d6] p-3 text-white"
          fill="currentColor"
        />
      </div>
      <h2 className="flex-1 text-[clamp(19px,1.7vw,30px)] phone:text-[20px]">
        {title}
      </h2>
      <ArrowRight className="phone:hidden" />
    </Link>
  ));
}

function Player({ video: [, title, id] }) {
  return (
    <div className="player">
      <iframe
        className="my-5 aspect-video w-full rounded-xl bg-black"
        title={title}
        src={"https://www.youtube-nocookie.com/embed/" + id}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <h1 className="text-[clamp(22px,2.4vw,40px)] tracking-[-0.04em]">
        {title}
      </h1>
      <a
        className="mt-5 justify-start text-accent"
        href={"https://youtu.be/" + id}
      >
        Watch on YouTube <ArrowUpRight />
      </a>
    </div>
  );
}

function Connect({ links }) {
  return (
    <>
      <div className="handle mb-8.5">
        <img src="/about.jpg" alt="" />
        Rüdiger · @rweritz
      </div>
      {Object.entries(links).map(([name, url]) => (
        <a
          key={name}
          href={"https://" + url}
          className="entry social py-[2.8svh]"
        >
          <h2 className="tablet:mr-auto">
            <Platform name={name} />
          </h2>
          <span className="ml-auto font-mono text-[14px] text-muted tablet:hidden">
            {url}
          </span>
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
    <section
      className="reader w-full overflow-auto overscroll-contain px-[max(6vw,(100%-900px)/2)] pb-[8svh] outline-none [scrollbar-color:var(--line)_transparent] compact:px-[5vw] phone:px-[4.5vw]"
      tabIndex={-1}
      aria-label={section}
    >
      <div className="sticky top-0 z-1 flex h-(--reader-bar-height) items-center justify-between bg-surface/40 text-[15px] text-accent backdrop-blur-[20px] phone:text-[14px]">
        <Link href={back}>
          <ChevronLeft /> {label}
        </Link>
        <Link
          className="size-10 rounded-full border border-line phone:size-8.5"
          href={base || "/"}
          aria-label="Close"
        >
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
          <h1 className="mt-[1.5svh] mb-[4svh] text-[clamp(58px,6vw,102px)] leading-[1.1] tracking-[-0.07em] capitalize phone:mt-2.5 phone:mb-6 phone:text-[44px]">
            {title}
          </h1>
          {section === "blog" && <Blog posts={posts} base={base} />}
          {section === "videos" && <Videos videos={videos} base={base} />}
          {section === "connect" && <Connect links={links} />}
        </div>
      )}
    </section>
  );
}
