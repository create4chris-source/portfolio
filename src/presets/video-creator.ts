import type { PortfolioContent } from "@/lib/config/types";

/**
 * VIDEO CREATOR PRESET. All names, clients, links and quotes are fake samples.
 * The sample videos are open-licensed short films by the Blender Foundation.
 * Copy any section into portfolio.config.ts to replace it with your own.
 */
export const videoCreator: PortfolioContent = {
  profile: {
    name: "Riley Demo",
    role: "Video Editor & Content Creator",
    location: "Example City",
    avatar: "/placeholders/avatar-video.svg",
    availability: "Taking edits for brands and creators",
    cv: { url: "/cv-example.pdf", label: "Download rate card" },
  },
  hero: {
    greeting: "Stories that keep people watching.",
    intro:
      "I'm {firstName}. I edit YouTube videos, short-form content and brand films. Sample text from the Video Creator preset.",
    buttons: [
      { label: "Watch the reel", href: "#hero-video" },
      { label: "Hire me", href: "#contact" },
    ],
    video: {
      url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      title: "Showreel (sample: Big Buck Bunny, Blender Foundation, CC BY 3.0)",
      poster: "/placeholders/video-reel.svg",
    },
  },
  about: {
    body:
      "I've edited (pretend) videos for creators and brands with millions of views between them. I care about pacing, sound and the first three seconds.\n\nThis is placeholder text. Replace it in `portfolio.config.ts`.",
    highlights: [
      { value: "250+", label: "Videos edited" },
      { value: "50M", label: "Views (sample)" },
      { value: "24h", label: "Shorts turnaround" },
    ],
  },
  services: {
    items: [
      { icon: "film", title: "YouTube editing", description: "Long-form edits with story, b-roll, captions and sound design.", price: "From $150 / video" },
      { icon: "smartphone", title: "Shorts & Reels", description: "Vertical edits with hooks, captions and trending formats." },
      { icon: "clapperboard", title: "Brand films", description: "Ads and product videos from script to final cut." },
      { icon: "camera", title: "Thumbnails", description: "Click-worthy thumbnails that match your channel." },
    ],
  },
  experience: {
    items: [
      { company: "Freelance", role: "Video Editor", start: "2021", description: "Editing for creators and small brands (sample entry)." },
      { company: "Sample Media", role: "Junior Editor", start: "2019", end: "2021", logo: "/placeholders/logo-sample.svg", highlights: ["Edited 3 weekly shows.", "Built the team's caption template library."] },
    ],
  },
  education: {
    items: [{ school: "Example Film School", degree: "Diploma in Film Production", start: "2017", end: "2019", logo: "/placeholders/logo-example.svg" }],
  },
  skills: {
    groups: [
      { name: "Editing", skills: ["Premiere Pro", "DaVinci Resolve", "Final Cut Pro", "CapCut"] },
      { name: "Craft", skills: ["Storytelling", "Color grading", "Sound design", "Motion graphics"] },
    ],
  },
  projects: {
    title: "Featured videos",
    subtitle: "Tap a video to play it. These are open-licensed sample films.",
    items: [
      { title: "Short Film Edit", description: "Sample: *Sintel* by the Blender Foundation (CC BY 3.0).", video: { url: "https://www.youtube.com/watch?v=eRsGyueVLvQ", title: "Sintel (sample video)", poster: "/placeholders/video-doc.svg" }, tags: ["Short film", "Color"] },
      { title: "Product Ad", description: "A 15-second product ad from a local video file.", video: { url: "/videos/sample-clip.mp4", title: "Product ad (sample clip)" }, tags: ["Ad", "Motion"] },
      { title: "Documentary Trailer", description: "Trailer cut for a fictional documentary.", image: "/placeholders/video-ad.svg", tags: ["Trailer"], href: "https://example.com" },
    ],
  },
  certifications: {
    items: [{ name: "Example Certified Editor", issuer: "Example Software Co.", date: "2023" }],
  },
  testimonials: {
    items: [
      { quote: "Our watch time went up 30% after Riley took over editing. (Sample quote.)", name: "Chris Placeholder", role: "YouTuber, 500k subs (fake)" },
      { quote: "Always on time, always on brand. (Sample quote.)", name: "Drew Demo", role: "Marketing Lead, Globex" },
    ],
  },
  contact: {
    message: "Send me your footage plan, deadline and budget. I'll reply with a quote.",
    email: "edits@example.com",
  },
  socials: [
    { icon: "youtube", url: "https://www.youtube.com/@your-channel", label: "YouTube", showInNav: true },
    { icon: "instagram", url: "https://www.instagram.com/your-username", label: "Instagram", showInNav: true },
    { icon: "tiktok", url: "https://www.tiktok.com/@your-username", label: "TikTok" },
    { icon: "vimeo", url: "https://vimeo.com/your-username", label: "Vimeo" },
  ],
};
