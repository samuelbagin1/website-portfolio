import { useEffect, useState } from "react";
import { DEFAULT_MARKDOWN_CSS, fetchMarkdownTheme, resolveMarkdownTheme } from "../lib/markdownTheme";

export default function useMarkdownTheme() {
  const [css, setCss] = useState(DEFAULT_MARKDOWN_CSS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchMarkdownTheme(controller.signal)
      .then((remoteCss) => {
        if (!controller.signal.aborted) setCss(resolveMarkdownTheme(remoteCss).css);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setCss(DEFAULT_MARKDOWN_CSS);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    // The article waits for its theme, but not for long.
    const timeout = window.setTimeout(() => setLoading(false), 4000);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return { css, setCss, loading };
}
