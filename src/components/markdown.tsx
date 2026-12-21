import { linkProps } from "@/lib/utils";
import Markdown from "react-markdown";

/** Renders Markdown from the config. Raw HTML is ignored for safety. */
export function Md({ children, className }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <Markdown
        skipHtml
        components={{
          a: ({ href = "", children }) => <a {...linkProps(href)}>{children}</a>,
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
