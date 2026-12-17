import { getPostBySlug } from "@/lib/sanity";
import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  return ogImage({
    eyebrow: post?.category ?? "Блог QA Roadmap",
    title: post?.title ?? "QA Roadmap",
    description: post?.excerpt,
  });
}
