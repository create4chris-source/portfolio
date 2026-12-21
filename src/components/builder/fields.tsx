"use client";

import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export const inputClass =
  "block w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2.5 text-base shadow-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm";

export const smallButton =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

function Hint({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="text-xs text-muted-foreground">
      {children}
    </p>
  );
}

interface TextProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  type?: "text" | "url" | "email" | "tel";
  multiline?: boolean;
  rows?: number;
  required?: boolean;
}

export function TextField({ label, value, onChange, hint, placeholder, type = "text", multiline, rows = 4, required }: TextProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const common = {
    id,
    value: value ?? "",
    placeholder,
    "aria-describedby": hint ? hintId : undefined,
    className: inputClass,
    required,
    autoComplete: "off",
  };
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <span className="text-muted-foreground"> (required)</span>}
      </label>
      {multiline ? (
        <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        // type="url" would block relative paths like "/me.jpg", so links use text with inputMode.
        <input
          {...common}
          type={type === "email" || type === "tel" ? type : "text"}
          inputMode={type === "url" ? "url" : undefined}
          autoCapitalize={type === "url" ? "none" : undefined}
          spellCheck={type === "url" ? false : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <Hint id={hintId}>{hint}</Hint>
    </div>
  );
}

const splitBy = {
  comma: (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean),
  line: (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean),
};
const joinBy = { comma: ", ", line: "\n" };
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Edits a string[] as comma-separated text or one item per line. */
export function ListField({
  label,
  value,
  onChange,
  hint,
  by = "comma",
  placeholder,
}: {
  label: string;
  value: string[] | undefined;
  onChange: (value: string[]) => void;
  hint?: ReactNode;
  by?: "comma" | "line";
  placeholder?: string;
}) {
  const items = value ?? [];
  const [draft, setDraft] = useState(items.join(joinBy[by]));
  // Keep what the person typed (trailing commas, blank lines) unless the value changed elsewhere.
  const shown = same(splitBy[by](draft), items) ? draft : items.join(joinBy[by]);
  return (
    <TextField
      label={label}
      hint={hint ?? (by === "comma" ? "Separate with commas." : "One per line.")}
      value={shown}
      multiline={by === "line"}
      rows={3}
      placeholder={placeholder}
      onChange={(v) => {
        setDraft(v);
        onChange(splitBy[by](v));
      }}
    />
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(inputClass, "appearance-auto")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Hint id={`${id}-hint`}>{hint}</Hint>
    </div>
  );
}

export function CheckField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
      />
      <div className="grid gap-0.5">
        <label htmlFor={id} className="text-sm font-medium leading-5">
          {label}
        </label>
        <Hint id={`${id}-hint`}>{hint}</Hint>
      </div>
    </div>
  );
}

/** A collapsible form section. */
export function Group({ title, description, children, defaultOpen = false, id, note }: { title: string; note?: string; description?: string; children: ReactNode; defaultOpen?: boolean; id?: string }) {
  return (
    <details id={id} open={defaultOpen} className="group rounded-xl border bg-card text-card-foreground">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span>
          {title}
          {note && <span className="ml-2 text-sm font-normal text-muted-foreground">{note}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="grid gap-4 border-t px-4 pb-5 pt-4">
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
    </details>
  );
}

/** Add, remove and reorder entries (schools, jobs, projects, ...). */
export function Repeater<T>({
  noun,
  items,
  onChange,
  create,
  render,
  name,
}: {
  /** Singular, lowercase: "project", "job". */
  noun: string;
  items: T[];
  onChange: (items: T[]) => void;
  create: () => NoInfer<T>;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  /** Short label for an entry, e.g. its title. */
  name?: (item: T) => string | undefined;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x!);
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {items.length === 0 && <p className="text-sm text-muted-foreground">No {noun}s yet.</p>}
      {items.map((item, i) => {
        const label = `${noun[0]!.toUpperCase()}${noun.slice(1)} ${i + 1}`;
        const extra = name?.(item)?.trim();
        return (
          <fieldset key={i} className="grid min-w-0 gap-3 rounded-lg border bg-background/60 p-3" data-entry={noun}>
            <legend className="max-w-full truncate px-1 text-sm font-semibold">
              {label}
              {extra && <span className="font-normal text-muted-foreground">: {extra}</span>}
            </legend>
            {render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={smallButton} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${noun} ${i + 1} up`}>
                <ArrowUp className="size-4" aria-hidden="true" /> Up
              </button>
              <button type="button" className={smallButton} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${noun} ${i + 1} down`}>
                <ArrowDown className="size-4" aria-hidden="true" /> Down
              </button>
              <button
                type="button"
                className={cn(smallButton, "ml-auto text-destructive hover:text-destructive")}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
                aria-label={`Remove ${noun} ${i + 1}`}
              >
                <Trash2 className="size-4" aria-hidden="true" /> Remove
              </button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" className={cn(smallButton, "justify-self-start")} onClick={() => onChange([...items, create()])}>
        <Plus className="size-4" aria-hidden="true" /> Add {noun}
      </button>
    </div>
  );
}
