import type { PortfolioContent } from "@/lib/config/types";

/**
 * KINETIC PRESET (animated). All names, clients, links and quotes are fake samples.
 * The name is the headline here, so it looks best with one to three short words.
 */
export const kinetic: PortfolioContent = {
  profile: {
    name: "Kofi Sample",
    role: "Motion Designer & Developer",
    location: "Remote",
    avatar: "/samples/kofi.svg",
    availability: "Two spots open this season",
  },
  hero: {
    greeting: "Motion design, and the code that runs it.",
    intro: "Title sequences, moving logos and websites that react to your hand. This is sample text from the Kinetic preset.",
    buttons: [
      { label: "See the work", href: "#projects" },
      { label: "Get in touch", href: "#contact" },
    ],
  },
  about: {
    body: "I started by making flip books in the corners of (pretend) school textbooks. Now I do the same thing with code, and the pages are bigger.\n\nThis is placeholder text. Replace it in `portfolio.config.ts`.",
  },
  services: {
    items: [
      { icon: "film", title: "Title sequences", description: "Openings for films, talks and video series." },
      { icon: "sparkles", title: "Moving identities", description: "A logo that moves, and the rules for how it moves." },
      { icon: "code", title: "Interactive sites", description: "Launch pages that respond to scrolling and touch.", price: "From $2,000" },
    ],
  },
  experience: {
    items: [
      { company: "Demo Motion", role: "Lead Motion Designer", start: "2023", description: "Runs the interactive side of the studio (sample entry)." },
      { company: "Sample Broadcast", role: "Motion Designer", start: "2019", end: "2023", description: "Titles and on-air graphics for a made-up channel (sample entry)." },
    ],
  },
  education: {
    items: [{ school: "Example Film School", degree: "Diploma in Animation", start: "2016", end: "2019" }],
  },
  skills: {
    groups: [
      { name: "Motion", skills: ["After Effects", "Cinema 4D", "Storyboards", "Type"] },
      { name: "Code", skills: ["WebGL", "TypeScript", "CSS", "Three.js"] },
    ],
  },
  projects: {
    subtitle: "Sample projects, made for this template.",
    items: [
      { title: "Slinky Radio", description: "A logo built from forty-four discs that turn with the music.", dates: "2026", image: "/samples/helix.webp", tags: ["Identity", "3D"], href: "https://example.com" },
      { title: "Go!", description: "Opening titles for a cycling film nobody has shot.", dates: "2026", image: "/samples/letters.webp", tags: ["Titles", "Type"], href: "https://example.com" },
      { title: "Marble Weather", description: "A forecast you can read across the room. More marbles, more rain.", dates: "2025", image: "/samples/swarm.webp", tags: ["Data", "WebGL"] },
      { title: "Block Party", description: "A map of a made-up city that rises where people meet.", dates: "2024", image: "/samples/city.webp", tags: ["Interactive"] },
    ],
  },
  certifications: { items: [{ name: "Example Motion Certificate", issuer: "Example Institute", date: "2022" }] },
  testimonials: {
    items: [
      { quote: "People stayed to watch the loading screen. (Sample quote.)", name: "Ama Placeholder", role: "Head of Brand, Mock Mobile" },
      { quote: "Every curve was explained, and then we got the code. (Sample quote.)", name: "Jo Demo", role: "Producer, Sample Broadcast" },
    ],
  },
  contact: {
    title: "Let's move something",
    message: "Tell me what should move and where people will see it. I reply within two working days.",
    email: "kofi@example.com",
  },
  socials: [
    { icon: "vimeo", url: "https://vimeo.com/your-username", label: "Vimeo", showInNav: true },
    { icon: "github", url: "https://github.com/your-username", label: "GitHub", showInNav: true },
    { icon: "linkedin", url: "https://www.linkedin.com/in/your-username", label: "LinkedIn" },
  ],
};
