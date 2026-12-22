import React from "react";
import Markdown from "markdown-to-jsx";
import { resolveMarkdownTheme } from "../lib/markdownTheme";
import { cn } from "../lib/utils";

function SafeLink({ href = "", children, ...props }) {
  const isSafe = /^(https?:\/\/|mailto:|#|\/)/i.test(href);
  const isExternal = /^https?:\/\//i.test(href);

  return (
    <a
      {...props}
      href={isSafe ? href : undefined}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}

function SafeImage({ src = "", alt = "", ...props }) {
  const isSafe = /^(https?:\/\/|\/)/i.test(src);
  return isSafe ? <img {...props} src={src} alt={alt} loading="lazy" /> : null;
}

function ScrollableTable(props) {
  return (
    <div className="markdown-table" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} />
    </div>
  );
}

export default function MarkdownRenderer({ children = "", css, className }) {
  const { scopedCss, custom } = resolveMarkdownTheme(css);

  return (
    <>
      {scopedCss && <style>{scopedCss}</style>}
      <div
        className={cn("develop-markdown", custom && "samuelbagin develop-markdown-custom", className)}
        data-theme={custom ? "dark" : undefined}
      >
        <Markdown
          options={{
            disableParsingRawHTML: true,
            forceBlock: true,
            overrides: {
              a: SafeLink,
              img: SafeImage,
              table: ScrollableTable,
            },
          }}
        >
          {children}
        </Markdown>
      </div>
    </>
  );
}
