import { BlogPostView, blogPostMetadata } from "@/views/BlogPostView";
import { getBlogPostSlugsService } from "@/server/blog/service";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getBlogPostSlugsService("vi");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return blogPostMetadata("vi", (await params).slug);
}

export default async function BlogPostPage({ params }: Props) {
  return <BlogPostView lang="vi" slug={(await params).slug} />;
}
