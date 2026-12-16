import { PageShell } from "@/components/page-shell";
import { portfolio } from "@/lib/config";
import Link from "next/link";

export default function NotFound() {
  return (
    <PageShell p={portfolio}>
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <p className="text-sm font-medium text-primary">404</p>
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <Link href="/" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Back home
        </Link>
      </div>
    </PageShell>
  );
}
