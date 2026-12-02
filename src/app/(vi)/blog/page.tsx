import { BlogIndexView, blogIndexMetadata } from "@/views/BlogIndexView";

export const revalidate = 300;

export const metadata = blogIndexMetadata("vi");

export default function BlogIndexPage() {
  return <BlogIndexView lang="vi" />;
}
