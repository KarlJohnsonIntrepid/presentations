export type SlideLayout = "title" | "section" | "content" | "two-column" | "code" | "diagram";

export type ParsedSlide = {
  path: string;
  title: string;
  layout: SlideLayout;
  markdown: string;
  notes: string;
};

const validLayouts = new Set(["title", "section", "content", "two-column", "code", "diagram"]);

function parseFrontmatter(source: string) {
  if (!source.startsWith("---\n")) return { data: {}, content: source };

  const end = source.indexOf("\n---", 4);
  if (end === -1) return { data: {}, content: source };

  const frontmatter = source.slice(4, end).trim();
  const content = source.slice(end + 4).trimStart();
  const data: Record<string, string> = {};

  for (const line of frontmatter.split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    data[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }

  return { data, content };
}

export function parseSlide(slide: { path: string; markdown: string }): ParsedSlide {
  const parsed = parseFrontmatter(slide.markdown);
  const notesMatch = parsed.content.match(/:::notes\s*([\s\S]*?)\s*:::/m);
  const notes = notesMatch?.[1]?.trim() ?? "";
  const markdown = parsed.content.replace(/:::notes\s*[\s\S]*?\s*:::/m, "").trim();
  const requestedLayout = parsed.data.layout ?? "content";
  const layout = validLayouts.has(requestedLayout) ? requestedLayout : "content";

  return {
    path: slide.path,
    title: parsed.data.title ?? "",
    layout: layout as SlideLayout,
    markdown,
    notes,
  };
}
