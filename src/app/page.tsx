import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/page-shell";
import { Portfolio } from "@/components/portfolio";
import { portfolio } from "@/lib/config";

export default function HomePage() {
  return (
    <PageShell p={portfolio}>
      <JsonLd p={portfolio} />
      <Portfolio p={portfolio} />
    </PageShell>
  );
}
