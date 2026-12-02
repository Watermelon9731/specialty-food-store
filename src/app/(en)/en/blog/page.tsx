import { BlogIndexView, blogIndexMetadata } from "@/views/BlogIndexView";

export const revalidate = 300;

export const metadata = blogIndexMetadata("en");

export default function EnBlogIndexPage() {
  return <BlogIndexView lang="en" />;
}
