import { isSectionVisible, type ResolvedPortfolio, type SectionId } from "@/lib/config";
import { AboutSection } from "./sections/about";
import { CertificationsSection } from "./sections/certifications";
import { ContactSection } from "./sections/contact";
import { EducationSection } from "./sections/education";
import { ExperienceSection } from "./sections/experience";
import { HeroSection } from "./sections/hero";
import { ProjectsSection } from "./sections/projects";
import { ServicesSection } from "./sections/services";
import { SkillsSection } from "./sections/skills";
import { TestimonialsSection } from "./sections/testimonials";

type SectionComponent = (props: { p: ResolvedPortfolio; index: number }) => React.ReactNode;

const SECTIONS: Record<SectionId, SectionComponent> = {
  hero: HeroSection,
  about: AboutSection,
  services: ServicesSection,
  experience: ExperienceSection,
  education: EducationSection,
  skills: SkillsSection,
  projects: ProjectsSection,
  certifications: CertificationsSection,
  testimonials: TestimonialsSection,
  contact: ContactSection,
};

/** Renders every visible section in the configured order. */
export function Portfolio({ p }: { p: ResolvedPortfolio }) {
  const visible = p.sectionOrder.filter((id) => isSectionVisible(p, id));
  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {visible.map((id, index) => {
        const Component = SECTIONS[id];
        return <Component key={id} p={p} index={index} />;
      })}
    </div>
  );
}
