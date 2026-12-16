import type { ServiceIcon, SocialIcon } from "@/lib/config/types";
import {
  Camera,
  Clapperboard,
  Code,
  Film,
  Globe,
  Layers,
  LayoutGrid,
  Mail,
  Megaphone,
  Monitor,
  Palette,
  PenTool,
  Phone,
  Rocket,
  Search,
  Server,
  Smartphone,
  Sparkles,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  siBehance,
  siBluesky,
  siDiscord,
  siDribbble,
  siFacebook,
  siFigma,
  siGithub,
  siInstagram,
  siMedium,
  siThreads,
  siTiktok,
  siTwitch,
  siVimeo,
  siWhatsapp,
  siX,
  siYoutube,
} from "simple-icons";

type IconProps = { className?: string };

// LinkedIn is not in simple-icons, so its path is kept here.
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const BRAND_PATHS: Partial<Record<SocialIcon, string>> = {
  github: siGithub.path,
  linkedin: LINKEDIN_PATH,
  x: siX.path,
  bluesky: siBluesky.path,
  threads: siThreads.path,
  instagram: siInstagram.path,
  facebook: siFacebook.path,
  youtube: siYoutube.path,
  vimeo: siVimeo.path,
  tiktok: siTiktok.path,
  twitch: siTwitch.path,
  dribbble: siDribbble.path,
  behance: siBehance.path,
  figma: siFigma.path,
  medium: siMedium.path,
  discord: siDiscord.path,
  whatsapp: siWhatsapp.path,
};

const GENERIC: Partial<Record<SocialIcon, LucideIcon>> = {
  email: Mail,
  phone: Phone,
  website: Globe,
};

export const SOCIAL_LABELS: Record<SocialIcon, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  x: "X",
  bluesky: "Bluesky",
  threads: "Threads",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  vimeo: "Vimeo",
  tiktok: "TikTok",
  twitch: "Twitch",
  dribbble: "Dribbble",
  behance: "Behance",
  figma: "Figma",
  medium: "Medium",
  discord: "Discord",
  whatsapp: "WhatsApp",
  email: "Email",
  phone: "Phone",
  website: "Website",
};

export function SocialIconSvg({ icon, className }: IconProps & { icon: SocialIcon }) {
  const Generic = GENERIC[icon];
  if (Generic) return <Generic className={className} aria-hidden="true" />;
  const path = BRAND_PATHS[icon];
  if (!path) return <Globe className={className} aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const SERVICE_ICONS: Record<ServiceIcon, LucideIcon> = {
  code: Code,
  server: Server,
  smartphone: Smartphone,
  layers: Layers,
  rocket: Rocket,
  search: Search,
  pen: PenTool,
  palette: Palette,
  layout: LayoutGrid,
  monitor: Monitor,
  camera: Camera,
  video: Video,
  film: Film,
  clapperboard: Clapperboard,
  megaphone: Megaphone,
  sparkles: Sparkles,
};

export function ServiceIconSvg({ icon, className }: IconProps & { icon?: ServiceIcon }) {
  const Icon = (icon && SERVICE_ICONS[icon]) || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
