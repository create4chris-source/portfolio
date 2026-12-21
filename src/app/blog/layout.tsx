import { PageShell } from "@/components/page-shell";
import { portfolio } from "@/lib/config";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <PageShell p={portfolio} narrow>{children}</PageShell>;
}
