import type { PortfolioContent } from "@/lib/config/types";

/**
 * DEVELOPER PRESET. All names, companies, links and quotes are fake samples.
 * Copy any section into portfolio.config.ts to replace it with your own.
 */
export const developer: PortfolioContent = {
  profile: {
    name: "Christian Example",
    role: "Full-Stack Developer",
    location: "Remote",
    avatar: "/samples/christian.svg",
    availability: "Open to new projects",
    cv: { url: "/cv-example.pdf", label: "Download CV" },
  },
  hero: {
    greeting: "{firstName} builds fast web apps.",
    intro:
      "I work in TypeScript, React and Node.js, from the first screen to the database behind it. This is sample text from the Developer preset.",
    buttons: [
      { label: "See my work", href: "#projects" },
      { label: "Get in touch", href: "#contact" },
    ],
  },
  about: {
    body:
      "I'm a placeholder developer with **8 years** of (pretend) experience turning rough ideas into reliable products. I like clean APIs, good tests and interfaces that work on any phone.\n\nReplace this text in `portfolio.config.ts`. Markdown works, so you can add [links](https://example.com) and **bold** text.",
    highlights: [
      { value: "8+", label: "Years building" },
      { value: "40+", label: "Projects shipped" },
      { value: "12", label: "Happy clients" },
    ],
  },
  services: {
    subtitle: "Ways I can help your team.",
    items: [
      { icon: "code", title: "Web apps", description: "Full-stack apps with React, Next.js and a solid backend." },
      { icon: "server", title: "APIs & backends", description: "REST and GraphQL APIs, databases and integrations." },
      { icon: "rocket", title: "Performance audits", description: "Faster load times and better Core Web Vitals.", price: "From $400" },
    ],
  },
  experience: {
    items: [
      {
        company: "Acme Corp",
        role: "Senior Developer",
        start: "2022",
        location: "Remote",
        logo: "/placeholders/logo-acme.svg",
        href: "https://example.com",
        description: "Lead developer on the customer dashboard (sample entry).",
        highlights: [
          "Cut page load time by 45% with server rendering and caching.",
          "Mentored 4 junior developers.",
        ],
      },
      {
        company: "Globex",
        role: "Developer",
        start: "2019",
        end: "2022",
        location: "Example City",
        logo: "/placeholders/logo-globex.svg",
        description: "Built internal tools and a public API used by partners.",
      },
      {
        company: "Initech",
        role: "Junior Developer",
        start: "2017",
        end: "2019",
        logo: "/placeholders/logo-initech.svg",
        description: "Maintained the marketing site and wrote automated tests.",
      },
    ],
  },
  education: {
    items: [
      {
        school: "Example State University",
        degree: "BSc Computer Science",
        start: "2013",
        end: "2017",
        logo: "/placeholders/logo-example.svg",
      },
    ],
  },
  skills: {
    groups: [
      { name: "Frontend", skills: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
      { name: "Backend", skills: ["Node.js", "PostgreSQL", "Redis", "GraphQL"] },
      { name: "Tools", skills: ["Docker", "GitHub Actions", "Vercel", "Playwright"] },
    ],
  },
  projects: {
    layout: "list",
    subtitle: "Sample projects. Replace them with your own.",
    items: [
      {
        title: "Metrics Dashboard",
        description: "A real-time analytics dashboard with charts, filters and CSV export.",
        dates: "2025",
        image: "/samples/dashboard.webp",
        tags: ["Next.js", "PostgreSQL", "Charts"],
        href: "https://example.com",
        links: [{ label: "Source", href: "https://example.com/source" }],
      },
      {
        title: "Booking App",
        description: "Mobile-first booking flow with payments and email reminders.",
        dates: "2024",
        image: "/samples/booking.webp",
        tags: ["React Native", "Node.js"],
        href: "https://example.com",
      },
      {
        title: "Animated Landing Page",
        description: "A product launch page with a background **video clip** instead of a static image.",
        dates: "2024",
        video: { url: "/videos/sample-clip.mp4", title: "Landing page preview" },
        tags: ["CSS", "Video"],
      },
      {
        title: "Team Wiki",
        description: "A searchable knowledge base with Markdown editing.",
        dates: "2023",
        image: "/samples/wiki.webp",
        tags: ["TypeScript", "Search"],
        href: "https://example.com",
      },
    ],
  },
  certifications: {
    items: [
      { name: "Example Cloud Developer", issuer: "Example Cloud Academy", date: "2024", href: "https://example.com/verify", credentialId: "DEMO-1234" },
      { name: "Sample Security Fundamentals", issuer: "Sample Institute", date: "2023" },
    ],
  },
  testimonials: {
    items: [
      { quote: "Christian shipped our dashboard ahead of schedule and documented everything. (Sample quote.)", name: "Pat Placeholder", role: "CTO, Acme Corp" },
      { quote: "Clear communication and clean code. We'd hire again. (Sample quote.)", name: "Casey Demo", role: "Founder, Globex" },
    ],
  },
  contact: {
    message: "Have a project in mind? Send me an email and I'll reply within two working days.",
    email: "hello@example.com",
  },
  socials: [
    { icon: "github", url: "https://github.com/your-username", label: "GitHub", showInNav: true },
    { icon: "linkedin", url: "https://www.linkedin.com/in/your-username", label: "LinkedIn", showInNav: true },
    { icon: "x", url: "https://x.com/your-username", label: "X" },
    { icon: "email", url: "mailto:hello@example.com", label: "Email" },
  ],
};
