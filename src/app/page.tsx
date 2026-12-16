import type { Metadata } from "next";
import { Navbar } from "@/components/marketing/Navbar";
import { Hero } from "@/components/marketing/Hero";
import { HomeAbout, HomeCTA, HomePrograms, HomeTracks, pickFeatured } from "@/components/marketing/HomeSections";
import { ProcessSteps, ToolsRail } from "@/components/marketing/HomeInteractive";
import { Testimonials } from "@/components/marketing/Testimonials";
import { FAQ } from "@/components/marketing/FAQ";
import { Footer } from "@/components/marketing/Footer";
import { getCourses } from "@/lib/sanity";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const courses = await getCourses();

  return (
    <div className="site min-h-screen bg-background">
      <a href="#main-content" className="skip-to-content">
        Перейти до вмісту
      </a>
      <Navbar overlay />
      <main id="main-content">
        <Hero featured={pickFeatured(courses)} />
        <HomeAbout />
        <HomePrograms courses={courses} />
        <ProcessSteps />
        <ToolsRail />
        <HomeTracks />
        <Testimonials />
        <FAQ />
        <HomeCTA />
      </main>
      <Footer />
    </div>
  );
}
