import type { PortfolioContent } from "@/lib/config/types";

/**
 * STUDIO PRESET (animated). All names, clients, links and quotes are fake samples.
 * The first five project pictures fill the opening screen, so use large ones.
 */
export const studio: PortfolioContent = {
  profile: {
    name: "Ines Sample",
    role: "3D Artist & Art Director",
    location: "Example City",
    avatar: "/samples/ines.svg",
    availability: "Booking from next month",
  },
  hero: {
    greeting: "Objects that only exist on screen.",
    intro: "I build still lifes, sets and products in 3D for brands that can't photograph them yet. This is sample text from the Studio preset.",
    buttons: [
      { label: "See the work", href: "#projects" },
      { label: "Start a project", href: "#contact" },
    ],
  },
  about: {
    body: "I trained as a set builder and moved to 3D when a (pretend) client asked for a room with no floor. I still light every scene the way I would on a real stage.\n\nThis is placeholder text. Replace it in `portfolio.config.ts`.",
  },
  services: {
    items: [
      { icon: "camera", title: "Product images", description: "Your product from any angle, before the first one is made.", price: "From $900" },
      { icon: "layers", title: "Set design", description: "Rooms, stages and backdrops for campaigns and covers." },
      { icon: "film", title: "Short loops", description: "Five to ten second animations for screens and social posts." },
    ],
  },
  experience: {
    items: [
      { company: "Mockup House", role: "Art Director", start: "2022", description: "Leads image campaigns for homeware and beauty clients (sample entry)." },
      { company: "Placeholder Pictures", role: "3D Artist", start: "2018", end: "2022", description: "Modelled and lit product scenes for print and web (sample entry)." },
    ],
  },
  education: {
    items: [{ school: "Example Academy of Stage", degree: "BA Set Design", start: "2014", end: "2018" }],
  },
  skills: {
    groups: [
      { name: "Craft", skills: ["Lighting", "Modelling", "Texturing", "Art direction"] },
      { name: "Tools", skills: ["Blender", "Houdini", "Substance", "Photoshop"] },
    ],
  },
  projects: {
    subtitle: "Sample projects, made for this template. Swap in your own.",
    items: [
      { title: "Five Stones", description: "A study in balance for a made-up spa. One light, no retouching.", dates: "2026", image: "/samples/stones.webp", tags: ["Still life", "Lighting"], href: "https://example.com" },
      { title: "Soft Rings", description: "Campaign pictures for swimming rings that don't exist.", dates: "2026", image: "/samples/rings.webp", tags: ["Product", "Campaign"], href: "https://example.com" },
      { title: "Blue Rooms", description: "A stage set in a single color, lit by one low sun.", dates: "2025", image: "/samples/arches.webp", tags: ["Set design"] },
      { title: "Lens", description: "Three glass balls bend the stripes behind them.", dates: "2025", image: "/samples/glass.webp", tags: ["Glass", "Color"] },
      { title: "Paper Tide", description: "A cover picture made of thirty-four cut sheets.", dates: "2024", image: "/samples/tide.webp", tags: ["Editorial"] },
    ],
  },
  certifications: { items: [{ name: "Example Certified Lighting Artist", issuer: "Example Institute", date: "2023" }] },
  testimonials: {
    items: [
      { quote: "We sold the lamp before we had made the lamp. (Sample quote.)", name: "Robin Placeholder", role: "Founder, Mock Lighting" },
      { quote: "Calm, exact and always a day early. (Sample quote.)", name: "Lee Demo", role: "Producer, Sample Agency" },
    ],
  },
  contact: {
    title: "Tell me what you can't photograph",
    message: "A sentence and a deadline are enough to start. I reply within two working days.",
    email: "ines@example.com",
  },
  socials: [
    { icon: "instagram", url: "https://www.instagram.com/your-username", label: "Instagram", showInNav: true },
    { icon: "behance", url: "https://www.behance.net/your-username", label: "Behance", showInNav: true },
    { icon: "linkedin", url: "https://www.linkedin.com/in/your-username", label: "LinkedIn" },
  ],
};
