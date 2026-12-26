import fs from "node:fs";
import matter from "gray-matter";
import Portfolio from "./portfolio";
export default function Page() {
  const path = "../src/content/blog/";
  const posts = fs
    .readdirSync(path)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path + file, "utf8"));
      return { ...data, content };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  return <Portfolio posts={posts} />;
}
