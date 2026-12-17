import { getCourseBySlug } from "@/lib/sanity";
import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return ogImage({
    eyebrow: "Курс QA Roadmap",
    title: course?.title ?? "QA Roadmap",
    description: course?.tagline ?? course?.description,
  });
}
