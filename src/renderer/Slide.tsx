import { useEffect, useMemo, useRef } from "react";
import MarkdownIt from "markdown-it";
import mermaid from "mermaid";
import type { ParsedSlide } from "../lib/parseSlide";

const markdown = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
});

markdown.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (token.info.trim() === "mermaid") {
    return `<pre class="mermaid">${token.content}</pre>`;
  }
  return self.renderToken(tokens, idx, options);
};

function assetPrefix(deckSlug: string) {
  return `./generated/decks/${deckSlug}/`;
}

function rewriteRelativeAssets(html: string, deckSlug: string) {
  return html.replace(/src="(?!https?:\/\/|\/|\.\/generated\/)([^"]+)"/g, `src="${assetPrefix(deckSlug)}$1"`);
}

export function Slide({ deckSlug, slide }: { deckSlug: string; slide: ParsedSlide }) {
  const ref = useRef<HTMLElement>(null);
  const html = useMemo(() => {
    return rewriteRelativeAssets(markdown.render(slide.markdown), deckSlug);
  }, [deckSlug, slide.markdown]);

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: "base" });
    if (ref.current?.querySelector(".mermaid")) {
      mermaid.run({ nodes: ref.current.querySelectorAll(".mermaid") });
    }
  }, [html]);

  return (
    <article ref={ref} className={`slide slide-${slide.layout}`} aria-label={slide.title}>
      <img className="slide-brand-logo" src="./theme/unsw-logo.png" alt="UNSW" />
      <div className="slide-content" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
