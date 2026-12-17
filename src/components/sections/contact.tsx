import { Md } from "@/components/markdown";
import { Section } from "@/components/section";
import { SocialLinks } from "@/components/social-links";
import type { ResolvedPortfolio } from "@/lib/config";
import { Mail, Phone } from "lucide-react";

const fieldCls =
  "w-full rounded-lg border bg-background px-3 py-2.5 text-base outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring sm:text-sm";

export function ContactSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { contact } = p;
  const formEndpoint = contact.formEndpoint?.startsWith("https://") ? contact.formEndpoint : undefined;
  return (
    <Section id="contact" index={index}>
      <div className="relative overflow-hidden rounded-2xl border bg-card p-6 sm:p-10">
        <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-32" aria-hidden="true" />
        <div className="relative flex flex-col items-center gap-5 text-center">
          <h2 id="contact-heading" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {contact.title ?? "Get in touch"}
          </h2>
          <Md className="prose max-w-md text-balance text-muted-foreground dark:prose-invert">{contact.message}</Md>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Mail className="size-4" aria-hidden="true" />
                {contact.email}
              </a>
            )}
            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border bg-background px-5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Phone className="size-4" aria-hidden="true" />
                {contact.phone}
              </a>
            )}
          </div>
          {formEndpoint && (
            <form action={formEndpoint} method="POST" className="grid w-full max-w-md gap-3 text-left">
              <label className="grid gap-1.5 text-sm font-medium">
                Name
                <input name="name" required autoComplete="name" className={fieldCls} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Email
                <input name="email" type="email" required autoComplete="email" className={fieldCls} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Message
                <textarea name="message" required rows={4} className={fieldCls} />
              </label>
              {/* Spam trap: hidden from people, filled in by bots. Formspree discards messages that fill it in. */}
              <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button type="submit" className="h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                Send message
              </button>
            </form>
          )}
          <SocialLinks socials={p.socials} />
        </div>
      </div>
    </Section>
  );
}
