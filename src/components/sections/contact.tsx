import { CopyButton } from "@/components/copy-button";
import { Md } from "@/components/markdown";
import { SocialLinks } from "@/components/social-links";
import type { ResolvedPortfolio } from "@/lib/config";
import { cn } from "@/lib/utils";

const fieldCls =
  "w-full rounded-md border border-transparent bg-background px-3.5 py-3 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-field-foreground";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-field-foreground";

export function ContactSection({ p }: { p: ResolvedPortfolio }) {
  const { contact } = p;
  const formEndpoint = contact.formEndpoint?.startsWith("https://") ? contact.formEndpoint : undefined;
  return (
    <section id="contact" data-band aria-labelledby="contact-heading" className="field mt-20 sm:mt-28">
      <div className={cn("wrap grid gap-x-16 gap-y-12 py-16 sm:py-24", formEndpoint && "lg:grid-cols-[1.2fr_1fr]")}>
        <div className="min-w-0">
          <h2 id="contact-heading" className="display text-[clamp(2.5rem,6.6vw,5rem)]">
            {contact.title ?? "Get in touch"}
          </h2>
          <Md className="mt-6 max-w-[46ch] text-pretty text-lg leading-relaxed sm:text-xl [&_a]:underline [&_a]:underline-offset-4">{contact.message}</Md>
          {contact.email && (
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={`mailto:${contact.email}`} className={cn("min-w-0 break-words text-xl font-semibold underline decoration-2 underline-offset-8 hover:decoration-4 sm:text-3xl", focus)}>
                {contact.email}
              </a>
              <CopyButton text={contact.email} label="Copy address" className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-field-foreground/60 px-4 font-medium hover:bg-field-foreground/10", focus)} />
            </div>
          )}
          {contact.phone && (
            <p className="mt-6">
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={cn("text-xl font-semibold underline underline-offset-8", focus)}>
                {contact.phone}
              </a>
            </p>
          )}
          {/* The address is already shown above in large type. */}
          <SocialLinks socials={contact.email ? p.socials.filter((s) => s.icon !== "email") : p.socials} />
        </div>
        {formEndpoint && (
          <form action={formEndpoint} method="POST" className="grid content-start gap-4">
            <label className="grid gap-1.5 font-medium">
              Name
              <input name="name" required autoComplete="name" className={fieldCls} />
            </label>
            <label className="grid gap-1.5 font-medium">
              Email
              <input name="email" type="email" required autoComplete="email" className={fieldCls} />
            </label>
            <label className="grid gap-1.5 font-medium">
              Message
              <textarea name="message" required rows={5} className={fieldCls} />
            </label>
            {/* Spam trap: hidden from people, filled in by bots. Formspree discards messages that fill it in. */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <button type="submit" className={cn("min-h-12 cursor-pointer justify-self-start rounded-md bg-field-foreground px-6 font-semibold text-field hover:bg-field-foreground/90", focus)}>
              Send message
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
