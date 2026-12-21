import { PageShell } from "@/components/page-shell";
import { portfolio } from "@/lib/config";
import Link from "next/link";

export default function NotFound() {
  return (
    <PageShell p={portfolio} narrow>
      <div className="flex flex-col items-start gap-5 py-16">
        <h1 className="display text-4xl sm:text-6xl">Page not found</h1>
        <p className="text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <Link href="/" className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Back home
        </Link>
      </div>
    </PageShell>
  );
}
