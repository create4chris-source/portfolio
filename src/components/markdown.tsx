import { isExternalUrl, withBase } from "@/lib/utils";
import Markdown from "react-markdown";

/** Renders Markdown from the config. Raw HTML is ignored for safety. */
export function Md({ children, className }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <Markdown
        skipHtml
        components={{
          a: ({ href = "", children }) =>
            isExternalUrl(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <a href={withBase(href)}>{children}</a>
            ),
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
