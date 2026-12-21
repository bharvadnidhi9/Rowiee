"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import "katex/dist/katex.min.css";

const allowedAttributes = {
  ...defaultSchema.attributes,
  code: [...(defaultSchema.attributes?.code ?? []), "className"],
  span: [...(defaultSchema.attributes?.span ?? []), "className", "style"],
  div: [...(defaultSchema.attributes?.div ?? []), "className"],
  a: [...(defaultSchema.attributes?.a ?? []), "href", "target", "rel"],
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 break-words text-[0.95rem] leading-7 text-text">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, [rehypeSanitize, { ...defaultSchema, attributes: allowedAttributes }]]}
        components={{
          a: ({ ...props }) => <a {...props} target="_blank" rel="noreferrer" className="underline" />,
          code: ({ ...props }) => <code {...props} className="rounded bg-[color-mix(in_srgb,var(--ghost)_10%,transparent)] px-1.5 py-0.5 font-mono text-sm" />,
          pre: ({ ...props }) => <pre {...props} className="overflow-auto rounded-xl border border-border p-4 font-mono text-sm" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
