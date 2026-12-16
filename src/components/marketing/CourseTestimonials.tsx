import { Testimonials, TESTIMONIALS } from "@/components/marketing/Testimonials";
import type { Quote } from "@/components/marketing/HomeInteractive";

export function CourseTestimonials({ testimonials = TESTIMONIALS }: { testimonials?: Quote[] }) {
  return <Testimonials quotes={testimonials} title="Студенти" muted="про навчання" />;
}
