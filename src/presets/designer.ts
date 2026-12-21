import type { PortfolioContent } from "@/lib/config/types";

/**
 * DESIGNER PRESET. All names, companies, links and quotes are fake samples.
 * Copy any section into portfolio.config.ts to replace it with your own.
 */
export const designer: PortfolioContent = {
  profile: {
    name: "Sam Sample",
    role: "Product & Brand Designer",
    location: "Example City",
    avatar: "/samples/sam.svg",
    availability: "Booking projects for next month",
    cv: { url: "/cv-example.pdf", label: "Download résumé" },
  },
  hero: {
    greeting: "Design that feels obvious.",
    intro:
      "I'm {name}, a product and brand designer helping small teams look as good as they work. Sample text from the Designer preset.",
    buttons: [
      { label: "View case studies", href: "#projects" },
      { label: "Book a call", href: "#contact" },
    ],
  },
  about: {
    body:
      "I design interfaces, brand systems and the small details in between. My process is simple: listen, sketch, test with real people, and polish.\n\nThis is placeholder text. Replace it in `portfolio.config.ts`.",
    photo: { src: "/samples/desk.webp", alt: "A drawing of a desk with an open sketchbook, a pencil and a cup of coffee" },
    highlights: [
      { value: "6 yrs", label: "Designing" },
      { value: "30+", label: "Brands" },
    ],
  },
  services: {
    subtitle: "Pick one, or combine them.",
    items: [
      { icon: "layout", title: "UI/UX design", description: "Research, wireframes and polished Figma files ready for developers." },
      { icon: "palette", title: "Brand identity", description: "Logo, colors, type and a short brand guide.", price: "From $1,200" },
      { icon: "monitor", title: "Web design", description: "Marketing sites that are easy to update." },
      { icon: "sparkles", title: "Design systems", description: "Reusable components and tokens that keep products consistent." },
    ],
  },
  experience: {
    items: [
      { company: "Acme Studio", role: "Lead Designer", start: "2023", logo: "/placeholders/logo-studio.svg", description: "Lead designer for app and web clients (sample entry)." },
      { company: "Sample Agency", role: "Product Designer", start: "2020", end: "2023", logo: "/placeholders/logo-sample.svg", highlights: ["Redesigned onboarding, lifting sign-ups by 22%.", "Built the agency's first design system."] },
    ],
  },
  education: {
    items: [
      { school: "Sample School of Art", degree: "BA Graphic Design", start: "2015", end: "2019", logo: "/placeholders/logo-sample.svg" },
    ],
  },
  skills: {
    groups: [
      { name: "Design", skills: ["UI design", "UX research", "Branding", "Typography", "Prototyping"] },
      { name: "Tools", skills: ["Figma", "Adobe Illustrator", "Photoshop", "Framer"] },
    ],
  },
  projects: {
    title: "Selected work",
    subtitle: "Sample case studies. Swap in your own images and links.",
    items: [
      { title: "Bloom Brand Identity", description: "Logo, palette and packaging for a fictional plant shop.", image: "/samples/brand.webp", tags: ["Branding", "Packaging"], href: "https://example.com", links: [{ label: "Case study", href: "https://example.com/case-study" }] },
      { title: "Finance App Redesign", description: "A calmer, simpler money app for first-time savers.", image: "/samples/finance.webp", tags: ["UI/UX", "Mobile"], href: "https://example.com" },
      { title: "Festival Posters", description: "A series of bold posters for a made-up music festival.", image: "/samples/poster.webp", tags: ["Print", "Illustration"] },
      { title: "Studio Website", description: "Portfolio site for a fictional architecture studio.", image: "/samples/studio.webp", tags: ["Web design"] },
    ],
  },
  certifications: {
    items: [{ name: "Example UX Certificate", issuer: "Example Design Institute", date: "2022", href: "https://example.com/verify" }],
  },
  testimonials: {
    items: [
      { quote: "Sam made our brand finally feel like us. (Sample quote.)", name: "Jamie Placeholder", role: "Owner, Bloom" },
      { quote: "Fast, thoughtful and easy to work with. (Sample quote.)", name: "Morgan Demo", role: "PM, Sample Agency" },
      { quote: "Our app reviews went up after the redesign. (Sample quote.)", name: "Taylor Example", role: "Founder, Acme Finance" },
    ],
  },
  contact: {
    title: "Let's work together",
    message: "Tell me about your project, timeline and budget. I usually reply within a day.",
    email: "studio@example.com",
  },
  socials: [
    { icon: "dribbble", url: "https://dribbble.com/your-username", label: "Dribbble", showInNav: true },
    { icon: "behance", url: "https://www.behance.net/your-username", label: "Behance", showInNav: true },
    { icon: "instagram", url: "https://www.instagram.com/your-username", label: "Instagram" },
    { icon: "linkedin", url: "https://www.linkedin.com/in/your-username", label: "LinkedIn" },
  ],
};
