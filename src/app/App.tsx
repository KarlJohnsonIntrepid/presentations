import { useEffect, useMemo, useState } from "react";
import { decks } from "../generated/decks";
import { parseSlide } from "../lib/parseSlide";
import { Slide } from "../renderer/Slide";

function selectedDeckSlug() {
  const params = new URLSearchParams(window.location.search);
  const explicit = params.get("deck");
  if (explicit) return explicit;

  const pathSlug = window.location.pathname.split("/").filter(Boolean).at(-1);
  return pathSlug && pathSlug !== "presentations" ? pathSlug : decks[0]?.slug;
}

export function App() {
  const deck = decks.find((candidate) => candidate.slug === selectedDeckSlug()) ?? decks[0];
  const slides = useMemo(() => deck?.slides.map(parseSlide) ?? [], [deck]);
  const params = new URLSearchParams(window.location.search);
  const isPrint = params.get("print") === "1";
  const requestedSlide = Number(params.get("slide"));
  const initialSlide = Number.isFinite(requestedSlide) && requestedSlide > 0 ? requestedSlide - 1 : 0;
  const [index, setIndex] = useState(initialSlide);
  const [showNotes, setShowNotes] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        setIndex((current) => Math.min(current + 1, slides.length - 1));
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        setIndex((current) => Math.max(current - 1, 0));
      }
      if (event.key.toLowerCase() === "n") {
        setShowNotes((current) => !current);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  if (!deck) {
    return <main className="empty-state">No decks found.</main>;
  }

  if (isPrint) {
    return (
      <main className={`deck deck-print theme-${deck.theme}`}>
        {slides.map((printSlide) => (
          <Slide key={printSlide.path} deckSlug={deck.slug} slide={printSlide} />
        ))}
      </main>
    );
  }

  const slide = slides[index];

  return (
    <main className={`deck theme-${deck.theme}`}>
      <Slide deckSlug={deck.slug} slide={slide} />
      <footer className="deck-chrome">
        <div>{deck.title}</div>
        <div>
          {index + 1} / {slides.length}
          <a className="deck-chrome-link" href="./deck.pdf" download>
            PDF
          </a>
          <button type="button" onClick={() => setShowNotes((current) => !current)} aria-pressed={showNotes}>
            Notes
          </button>
        </div>
      </footer>
      {showNotes && slide.notes ? <aside className="notes-panel">{slide.notes}</aside> : null}
    </main>
  );
}
