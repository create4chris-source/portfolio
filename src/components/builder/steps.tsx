"use client";

import { CheckField, Group, ListField, Repeater, SelectField, smallButton, TextField } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { PhotoField } from "@/components/builder/photo-field";
import { SOCIAL_LABELS } from "@/components/icons";
import { findSampleSections, removeSamples } from "@/lib/config/samples";
import { SERVICE_ICONS, SOCIAL_ICONS, type ContentKey, type ListSection, type SectionId } from "@/lib/config/types";
import { Eraser, FileText } from "lucide-react";

const socialOptions = SOCIAL_ICONS.map((i) => ({ value: i, label: SOCIAL_LABELS[i] }));
const serviceOptions = [{ value: "", label: "No icon" }, ...SERVICE_ICONS.map((i) => ({ value: i, label: i }))] as const;

/** Heading and subtitle fields shared by the list sections. */
function ListHeading<T>({ value, onChange }: { value: ListSection<T>; onChange: (v: ListSection<T>) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField label="Section heading" placeholder="Leave empty for the default" value={value.title} onChange={(title) => onChange({ ...value, title })} />
      <TextField label="Subtitle" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
    </div>
  );
}


/** Remove just this section's made-up entries, keeping anything the person added. */
export function ClearSamples({ id, form, noun }: { id: ContentKey; form: Form; noun: string }) {
  const { state, edit } = form;
  if (!findSampleSections(state.content).includes(id)) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground">
      <p>These are made-up {noun} to show you the format.</p>
      <button type="button" className={smallButton} onClick={() => edit((d) => void Object.assign(d.content, { [id]: removeSamples(d.content)[id] }))}>
        <Eraser className="size-4" aria-hidden="true" /> Remove them
      </button>
    </div>
  );
}

function SectionTools({ id, form }: { id: SectionId & ContentKey; form: Form }) {
  return (
    <>
      <CheckField label="Show this section" checked={form.state.sections[id]} onChange={(v) => form.edit((d) => void (d.sections[id] = v))} />
      <ClearSamples id={id} form={form} noun="entries" />
    </>
  );
}

/** Step 2: the few things every portfolio needs. */
export function YouStep({ form }: { form: Form }) {
  const { state, edit, setContent } = form;
  const c = state.content;
  return (
    <div className="grid gap-10">
      <Fields title="About you">
        <TextField label="Full name" required value={c.profile.name} onChange={(v) => edit((d) => void (d.content.profile.name = v))} />
        <TextField label="Job title" required placeholder="Graphic designer" value={c.profile.role} onChange={(v) => edit((d) => void (d.content.profile.role = v))} />
        <PhotoField form={form} label="Your photo" name="photo" value={c.profile.avatar} onChange={(v) => edit((d) => void (d.content.profile.avatar = v))} hint="Shown as a tall rectangle. No photo? Leave it out." />
        <TextField label="Headline" required hint="The biggest text on the page. {firstName} turns into your first name." value={c.hero.greeting} onChange={(v) => edit((d) => void (d.content.hero.greeting = v))} />
        <TextField label="Short intro" required multiline rows={3} hint="One or two sentences: what you do, and for whom." value={c.hero.intro} onChange={(v) => edit((d) => void (d.content.hero.intro = v))} />
        <TextField label="Your story" multiline rows={6} hint="Leave an empty line between paragraphs. Empty = no About section." value={c.about.body} onChange={(v) => edit((d) => void (d.content.about.body = v))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Location" placeholder="Remote" value={c.profile.location} onChange={(v) => edit((d) => void (d.content.profile.location = v))} />
          <TextField label="Status" placeholder="Open to new projects" value={c.profile.availability} onChange={(v) => edit((d) => void (d.content.profile.availability = v))} />
        </div>
      </Fields>
      <Fields title="How people reach you">
        <TextField label="Email" type="email" hint="Everyone who visits your site can see this." value={c.contact.email} onChange={(v) => edit((d) => void (d.content.contact.email = v))} />
        <TextField label="Phone (optional)" type="tel" value={c.contact.phone} onChange={(v) => edit((d) => void (d.content.contact.phone = v))} />
        <TextField label="Message above your email" multiline rows={2} value={c.contact.message} onChange={(v) => edit((d) => void (d.content.contact.message = v))} />
      </Fields>
      <Fields title="Your links">
        <ClearSamples id="socials" form={form} noun="links" />
        <Repeater
          noun="link"
          items={c.socials}
          onChange={(v) => setContent("socials", v)}
          create={() => ({ icon: "website" as const, url: "" })}
          name={(s) => s.label || s.icon}
          render={(s, set) => (
            <>
              <SelectField label="Icon" value={s.icon} options={socialOptions} onChange={(icon) => set({ icon })} />
              <TextField label="Link" type="url" placeholder="https://..." hint='For email use "mailto:you@example.com".' value={s.url} onChange={(url) => set({ url })} />
              <TextField label="Name" placeholder="GitHub" value={s.label} onChange={(label) => set({ label })} />
              <CheckField label="Also show at the top of every page" checked={Boolean(s.showInNav)} onChange={(showInNav) => set({ showInNav })} />
            </>
          )}
        />
      </Fields>
    </div>
  );
}

/** Step 3: projects. */
export function WorkStep({ form }: { form: Form }) {
  const { state, edit, setContent } = form;
  const c = state.content;
  return (
    <div className="grid gap-5">
      <ClearSamples id="projects" form={form} noun="projects" />
        <SelectField
          label="Layout"
          value={c.projects.layout ?? "showcase"}
          options={[
            { value: "showcase", label: "Showcase: big pictures" },
            { value: "list", label: "List: compact rows" },
          ]}
          onChange={(layout) => edit((d) => void (d.content.projects.layout = layout))}
        />
        <ListHeading value={c.projects} onChange={(v) => setContent("projects", { ...c.projects, ...v })} />
        <Repeater
          noun="project"
          items={c.projects.items}
          onChange={(items) => edit((d) => void (d.content.projects.items = items))}
          create={() => ({ title: "", description: "" })}
          name={(x) => x.title}
          render={(x, set) => (
            <>
              <TextField label="Project name" value={x.title} onChange={(title) => set({ title })} />
              <TextField label="Description" multiline rows={3} value={x.description} onChange={(description) => set({ description })} />
              <TextField label="Dates" placeholder="2025" value={x.dates} onChange={(dates) => set({ dates })} />
              <TextField label="Main link" type="url" placeholder="https://..." value={x.href} onChange={(href) => set({ href })} />
              <PhotoField form={form} label="Picture" value={x.image} onChange={(image) => set({ image })} name={x.title || "project"} />
              <TextField
                label="Video instead of an image"
                type="url"
                placeholder="YouTube, Vimeo or /clip.mp4"
                value={x.video?.url}
                onChange={(url) => set({ video: { title: x.title, ...x.video, url } })}
              />
              <ListField label="Tags" value={x.tags} onChange={(tags) => set({ tags })} />
              <p className="text-sm font-medium">Extra links</p>
              <Repeater
                noun="extra link"
                items={x.links ?? []}
                onChange={(links) => set({ links })}
                create={() => ({ label: "", href: "" })}
                name={(l) => l.label}
                render={(l, setLink) => (
                  <>
                    <TextField label="Text" placeholder="Source" value={l.label} onChange={(label) => setLink({ label })} />
                    <TextField label="Link" type="url" value={l.href} onChange={(href) => setLink({ href })} />
                  </>
                )}
              />
            </>
          )}
        />
    </div>
  );
}

/** Step 4: everything else. All of it is optional. */
export function MoreStep({ form }: { form: Form }) {
  const { state, edit, setContent } = form;
  const c = state.content;
  return (
    <div className="grid gap-3">
      <Group title="Experience" note={state.sections.experience ? undefined : "Hidden"}>
        <SectionTools id="experience" form={form} />
        <ListHeading value={c.experience} onChange={(v) => setContent("experience", v)} />
        <Repeater
          noun="job"
          items={c.experience.items}
          onChange={(items) => edit((d) => void (d.content.experience.items = items))}
          create={() => ({ company: "", role: "", start: "" })}
          name={(x) => x.company}
          render={(x, set) => (
            <>
              <TextField label="Company" value={x.company} onChange={(company) => set({ company })} />
              <TextField label="Role" value={x.role} onChange={(role) => set({ role })} />
              <div className="grid grid-cols-2 gap-3">
                <TextField label="Start" placeholder="2022" value={x.start} onChange={(start) => set({ start })} />
                <TextField label="End" placeholder="Empty = Present" value={x.end} onChange={(end) => set({ end })} />
              </div>
              <TextField label="Location" value={x.location} onChange={(location) => set({ location })} />
              <TextField label="Company website" type="url" value={x.href} onChange={(href) => set({ href })} />
              <TextField label="Logo" type="url" placeholder="/logo.png" value={x.logo} onChange={(logo) => set({ logo })} />
              <TextField label="Description" multiline rows={3} value={x.description} onChange={(description) => set({ description })} />
              <ListField label="Bullet points" by="line" value={x.highlights} onChange={(highlights) => set({ highlights })} />
            </>
          )}
        />
      </Group>
      <Group title="Education" note={state.sections.education ? undefined : "Hidden"}>
        <SectionTools id="education" form={form} />
        <ListHeading value={c.education} onChange={(v) => setContent("education", v)} />
        <Repeater
          noun="school"
          items={c.education.items}
          onChange={(items) => edit((d) => void (d.content.education.items = items))}
          create={() => ({ school: "", degree: "" })}
          name={(x) => x.school}
          render={(x, set) => (
            <>
              <TextField label="School" value={x.school} onChange={(school) => set({ school })} />
              <TextField label="Degree or course" value={x.degree} onChange={(degree) => set({ degree })} />
              <div className="grid grid-cols-2 gap-3">
                <TextField label="Start" value={x.start} onChange={(start) => set({ start })} />
                <TextField label="End" value={x.end} onChange={(end) => set({ end })} />
              </div>
              <TextField label="School website" type="url" value={x.href} onChange={(href) => set({ href })} />
              <TextField label="Logo" type="url" value={x.logo} onChange={(logo) => set({ logo })} />
              <TextField label="Description" multiline rows={2} value={x.description} onChange={(description) => set({ description })} />
            </>
          )}
        />
      </Group>
      <Group title="Skills" note={state.sections.skills ? undefined : "Hidden"}>
        <SectionTools id="skills" form={form} />
        <TextField label="Section heading" placeholder="Skills" value={c.skills.title} onChange={(v) => edit((d) => void (d.content.skills.title = v))} />
        <Repeater
          noun="skill group"
          items={c.skills.groups}
          onChange={(groups) => edit((d) => void (d.content.skills.groups = groups))}
          create={() => ({ name: "", skills: [] })}
          name={(g) => g.name}
          render={(g, set) => (
            <>
              <TextField label="Group name" placeholder="Frontend" value={g.name} onChange={(name) => set({ name })} />
              <ListField label="Skills" placeholder="React, TypeScript" value={g.skills} onChange={(skills) => set({ skills })} />
            </>
          )}
        />
      </Group>
      <Group title="Services" note={state.sections.services ? undefined : "Hidden"}>
        <SectionTools id="services" form={form} />
        <ListHeading value={c.services} onChange={(v) => setContent("services", v)} />
        <Repeater
          noun="service"
          items={c.services.items}
          onChange={(items) => edit((d) => void (d.content.services.items = items))}
          create={() => ({ title: "", description: "" })}
          name={(x) => x.title}
          render={(x, set) => (
            <>
              <TextField label="Service" value={x.title} onChange={(title) => set({ title })} />
              <TextField label="Description" multiline rows={2} value={x.description} onChange={(description) => set({ description })} />
              <SelectField label="Icon" value={x.icon ?? ""} options={serviceOptions} onChange={(icon) => set({ icon: icon || undefined })} />
              <TextField label="Price note" placeholder="From $500" value={x.price} onChange={(price) => set({ price })} />
            </>
          )}
        />
      </Group>
      <Group title="Certifications" note={state.sections.certifications ? undefined : "Hidden"}>
        <SectionTools id="certifications" form={form} />
        <ListHeading value={c.certifications} onChange={(v) => setContent("certifications", v)} />
        <Repeater
          noun="certificate"
          items={c.certifications.items}
          onChange={(items) => edit((d) => void (d.content.certifications.items = items))}
          create={() => ({ name: "", issuer: "" })}
          name={(x) => x.name}
          render={(x, set) => (
            <>
              <TextField label="Name" value={x.name} onChange={(name) => set({ name })} />
              <TextField label="Issued by" value={x.issuer} onChange={(issuer) => set({ issuer })} />
              <TextField label="Date" value={x.date} onChange={(date) => set({ date })} />
              <TextField label="Link to verify it" type="url" value={x.href} onChange={(href) => set({ href })} />
              <TextField label="Credential ID" value={x.credentialId} onChange={(credentialId) => set({ credentialId })} />
            </>
          )}
        />
      </Group>
      <Group title="Testimonials" note={state.sections.testimonials ? undefined : "Hidden"} description="Only use quotes people actually gave you.">
        <SectionTools id="testimonials" form={form} />
        <ListHeading value={c.testimonials} onChange={(v) => setContent("testimonials", v)} />
        <Repeater
          noun="testimonial"
          items={c.testimonials.items}
          onChange={(items) => edit((d) => void (d.content.testimonials.items = items))}
          create={() => ({ quote: "", name: "" })}
          name={(x) => x.name}
          render={(x, set) => (
            <>
              <TextField label="Quote" multiline rows={3} value={x.quote} onChange={(quote) => set({ quote })} />
              <TextField label="Name" value={x.name} onChange={(name) => set({ name })} />
              <TextField label="Role or company" value={x.role} onChange={(role) => set({ role })} />
              <TextField label="Photo" type="url" value={x.avatar} onChange={(avatar) => set({ avatar })} />
            </>
          )}
        />
      </Group>
      <Group title="CV or résumé">
        <CvField value={c.profile.cv?.url} onChange={(url) => edit((d) => void (d.content.profile.cv = url ? { ...d.content.profile.cv, url } : undefined))} />
        <TextField label="CV button text" placeholder="Download CV" value={c.profile.cv?.label} onChange={(v) => edit((d) => void (d.content.profile.cv = { url: d.content.profile.cv?.url ?? "", label: v }))} />
      </Group>
      <Group title="Top of the page: buttons and video">
            <p className="text-sm font-medium">Buttons (up to two)</p>
        <Repeater
          noun="button"
          items={c.hero.buttons ?? []}
          onChange={(v) => edit((d) => void (d.content.hero.buttons = v))}
          create={() => ({ label: "", href: "" })}
          name={(b) => b.label}
          render={(b, set) => (
            <>
              <TextField label="Text" value={b.label} onChange={(label) => set({ label })} />
              <TextField label="Link" type="url" placeholder="#projects or https://..." value={b.href} onChange={(href) => set({ href })} />
            </>
          )}
        />
        <TextField
          label="Intro video link (optional)"
          type="url"
          placeholder="https://www.youtube.com/watch?v=..."
          hint="YouTube, Vimeo or an .mp4 in the public folder."
          value={c.hero.video?.url}
          onChange={(url) => edit((d) => void (d.content.hero.video = { title: "", ...d.content.hero.video, url }))}
        />
        <TextField label="Video title" value={c.hero.video?.title} onChange={(title) => edit((d) => void (d.content.hero.video = { url: "", ...d.content.hero.video, title }))} />
      </Group>
      <Group title="About: extras">
        <TextField label="Section heading" placeholder="About" value={c.about.title} onChange={(v) => edit((d) => void (d.content.about.title = v))} />
          <PhotoField form={form} label="Second photo" name="about" value={c.about.photo?.src} onChange={(src) => edit((d) => void (d.content.about.photo = { alt: "", ...d.content.about.photo, src }))} />
        <TextField label="Photo description (for screen readers)" value={c.about.photo?.alt} onChange={(alt) => edit((d) => void (d.content.about.photo = { src: "", ...d.content.about.photo, alt }))} />
        <p className="text-sm font-medium">Small stats</p>
        <Repeater
          noun="stat"
          items={c.about.highlights ?? []}
          onChange={(v) => edit((d) => void (d.content.about.highlights = v))}
          create={() => ({ value: "", label: "" })}
          name={(h) => h.value}
          render={(h, set) => (
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Number" placeholder="8+" value={h.value} onChange={(value) => set({ value })} />
              <TextField label="Label" placeholder="Years experience" value={h.label} onChange={(label) => set({ label })} />
            </div>
          )}
        />
      </Group>
      <Group title="Contact: heading and form">
        <TextField label="Section heading" placeholder="Get in touch" value={c.contact.title} onChange={(v) => edit((d) => void (d.content.contact.title = v))} />
              <TextField
          label="Contact form address (optional)"
          type="url"
          placeholder="https://formspree.io/f/..."
          hint="From a form service such as Formspree. Leave empty for no form."
          value={c.contact.formEndpoint}
          onChange={(v) => edit((d) => void (d.content.contact.formEndpoint = v))}
        />
      </Group>
      <Group title="Site settings">
            <CheckField label="Show the light/dark switch" checked={state.site.showModeToggle} onChange={(v) => edit((d) => void (d.site.showModeToggle = v))} />
        <CheckField label="Turn on the blog" hint="It starts with the template's own posts. Replace the files in the content folder with yours first." checked={state.site.blog} onChange={(v) => edit((d) => void (d.site.blog = v))} />
        <TextField label="Site address" type="url" placeholder="https://yourname.com" hint="Leave empty to use your Vercel or GitHub Pages address." value={state.site.url} onChange={(v) => edit((d) => void (d.site.url = v))} />
        <TextField label="Language code" placeholder="en" value={state.site.language} onChange={(v) => edit((d) => void (d.site.language = v))} />
        <ListField label="Search keywords" value={state.site.keywords} onChange={(v) => edit((d) => void (d.site.keywords = v))} />
        <TextField label="X/Twitter handle" placeholder="@yourname" value={state.site.twitterHandle} onChange={(v) => edit((d) => void (d.site.twitterHandle = v))} />
        <TextField label="Google Analytics ID" placeholder="G-XXXXXXXXXX" hint="Optional. Leave empty for no analytics." value={state.site.googleAnalyticsId} onChange={(v) => edit((d) => void (d.site.googleAnalyticsId = v))} />
        <TextField label="Initials (for the browser tab icon)" placeholder="CE" value={c.profile.initials} onChange={(v) => edit((d) => void (d.content.profile.initials = v))} />
      </Group>
    </div>
  );
}

/** Only the file's name is needed here. The file itself is uploaded in the last step. */
function CvField({ value, onChange }: { value?: string; onChange: (url: string) => void }) {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${smallButton} cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring`}>
          <FileText className="size-4" aria-hidden="true" /> {value ? "Change CV" : "Choose CV"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Choose your CV (PDF)"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange(`/${encodeURIComponent(file.name)}`);
              e.target.value = "";
            }}
          />
        </label>
        {value && (
          <button type="button" className={smallButton} onClick={() => onChange("")}>
            Remove CV
          </button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{value ? "The last step shows where to upload this file." : "A PDF works best. Without one there's no download button."}</p>
      <TextField label="CV file name or link" type="url" placeholder="/cv.pdf" value={value} onChange={onChange} />
    </div>
  );
}

function Fields({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5">
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      {children}
    </section>
  );
}

