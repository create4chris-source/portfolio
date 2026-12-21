/**
 * ============================================================================
 *  PORTFOLIO CONFIG: the only file you need to edit.
 * ============================================================================
 *
 *  How it works, in 4 steps:
 *   1. Pick a preset (developer, designer, videoCreator, studio or kinetic).
 *   2. Set your site settings (theme, light/dark mode, URL).
 *   3. Switch sections on or off.
 *   4. Fill in your own details below.
 *
 *  Any section you do NOT fill in here shows the preset's SAMPLE content.
 *  While that happens, a small "sample content" note appears at the bottom of
 *  your site so you never publish fake projects or quotes by accident.
 *
 *  To customise a section that comes from the preset (projects, experience,
 *  testimonials, ...): open the preset file in src/presets/, copy that section,
 *  paste it below, and edit it.
 *
 *  Images, videos and your CV go in the /public folder.
 *  "/me.jpg" means the file public/me.jpg.
 *
 *  Editing on a phone? Open this file on github.com, tap the pencil icon,
 *  edit, then tap "Commit changes". Vercel rebuilds your site automatically.
 * ============================================================================
 */
import { definePortfolio } from "@/lib/config/define";

export default definePortfolio({
  // ---------------------------------------------------------------------------
  // 1. PRESET: "developer" | "designer" | "videoCreator" | "studio" | "kinetic"
  // ---------------------------------------------------------------------------
  preset: "developer",

  // ---------------------------------------------------------------------------
  // 2. SITE SETTINGS
  // ---------------------------------------------------------------------------
  site: {
    url: "", // e.g. "https://yourname.com". Leave "" to use your Vercel address.
    language: "en",
    theme: "ocean", // "mono" | "ocean" | "forest" | "sunset" | "orchid"
    colorMode: "system", // "light" | "dark" | "system"
    showModeToggle: true, // sun/moon button for visitors
    showThemePicker: false, // let visitors try all 5 color themes
    showPresetSwitcher: false, // template demo only: links to all presets
    blog: true, // turns /blog on or off. Posts live in the /content folder.
    keywords: ["portfolio", "developer"],
    twitterHandle: "",
    googleSiteVerification: "",
    googleAnalyticsId: "", // e.g. "G-XXXXXXXXXX". Empty = no analytics.
  },

  // ---------------------------------------------------------------------------
  // 3. SECTIONS: true = show, false = hide. Empty sections hide on their own.
  // ---------------------------------------------------------------------------
  sections: {
    hero: true,
    about: true,
    services: true,
    experience: true,
    education: true,
    skills: true,
    projects: true,
    certifications: true,
    testimonials: true,
    contact: true,
  },
  // Optional: change the order. Sections you leave out keep their default spot.
  // sectionOrder: ["hero", "projects", "about", "experience", "contact"],

  // ---------------------------------------------------------------------------
  // 4. YOUR DETAILS (sample values below are fake; replace them)
  // ---------------------------------------------------------------------------
  profile: {
    name: "Christian Example",
    role: "Full-Stack Developer",
    location: "Remote",
    avatar: "/samples/christian.svg", // e.g. "/me.jpg"
    availability: "Open to new projects", // remove this line to hide the badge
    cv: { url: "/cv-example.pdf", label: "Download CV" }, // your PDF in /public
  },

  hero: {
    greeting: "{firstName} builds fast web apps.", // {firstName} and {name} are filled in for you
    intro:
      "I work in TypeScript, React and Node.js, from the first screen to the database behind it. Replace this sentence with your own.",
    buttons: [
      { label: "See my work", href: "#projects" },
      { label: "Get in touch", href: "#contact" },
    ],
    // A showreel or intro video (YouTube, Vimeo or an .mp4 in /public):
    // video: { url: "https://www.youtube.com/watch?v=VIDEO_ID", title: "My showreel" },
  },

  about: {
    body:
      "Write a short story about yourself here. What do you do, who do you help, and what are you great at?\n\nMarkdown works: **bold**, *italic* and [links](https://example.com).",
    highlights: [
      { value: "8+", label: "Years building" },
      { value: "40+", label: "Projects shipped" },
      { value: "12", label: "Happy clients" },
    ],
  },

  contact: {
    message: "Have a project in mind? Send me an email and I'll reply within two working days.",
    email: "hello@example.com",
    // phone: "+1 555 0100",
    // formEndpoint: "https://formspree.io/f/your-form-id", // shows a contact form
  },

  // Social links. icon options: github, linkedin, x, bluesky, threads, instagram,
  // facebook, youtube, vimeo, tiktok, twitch, dribbble, behance, figma, medium,
  // discord, whatsapp, email, phone, website. showInNav adds it to the top of every page.
  socials: [
    { icon: "github", url: "https://github.com/your-username", label: "GitHub", showInNav: true },
    { icon: "linkedin", url: "https://www.linkedin.com/in/your-username", label: "LinkedIn", showInNav: true },
    { icon: "email", url: "mailto:hello@example.com", label: "Email" },
  ],

  // Want your own projects, experience, skills...? Copy those sections from
  // src/presets/developer.ts (or designer.ts / video-creator.ts) and paste here.
  // Example:
  // projects: {
  //   items: [
  //     {
  //       title: "My App",
  //       description: "What it does, in one sentence.",
  //       image: "/my-app.png",
  //       href: "https://my-app.com",
  //       tags: ["React"],
  //     },
  //   ],
  // },
});
