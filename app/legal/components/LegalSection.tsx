import type { ReactNode } from "react";
import type { LegalBlock } from "../lib/legal";

type LegalSectionProps = {
  id: string;
  number: number;
  title: string;
  blocks: readonly LegalBlock[];
};

function renderRichText(text: string): ReactNode[] {
  const emailPattern = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(emailPattern)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <span
        key={`${start}-${match[0]}`}
        style={{
          fontFamily: "var(--font-jetbrains-mono), monospace",
          fontSize: "0.9em",
          color: "var(--ink, #e8f0ea)",
        }}
      >
        {match[0]}
      </span>,
    );
    cursor = start + match[0].length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function renderBlock(block: LegalBlock, index: number): ReactNode {
  if (block.type === "list") {
    const items = block.items ?? [];
    return (
      <ul
        key={index}
        style={{
          margin: 0,
          paddingLeft: 20,
          color: "var(--soft, #9aada0)",
        }}
      >
        {items.map((item, itemIndex) => (
          <li key={`${index}-${itemIndex}`} style={{ marginBottom: 6, lineHeight: 1.65 }}>
            {renderRichText(item)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p
      key={index}
      style={{
        margin: 0,
        color: "var(--soft, #9aada0)",
        lineHeight: 1.7,
      }}
    >
      {renderRichText(block.text)}
    </p>
  );
}

export function LegalSection({
  id,
  number,
  title,
  blocks,
}: LegalSectionProps) {
  const headingId = `${id}-title`;
  const safeBlocks = blocks ?? [];

  return (
    <section id={id} aria-labelledby={headingId} style={{ marginBottom: 36 }}>
      <h2
        id={headingId}
        style={{
          fontSize: "1.15rem",
          fontWeight: 600,
          color: "var(--ink, #e8f0ea)",
          margin: "0 0 12px",
          letterSpacing: "-0.01em",
        }}
      >
        <span
          style={{
            color: "var(--accent, #b8e0c8)",
            marginRight: 8,
          }}
        >
          {number}.
        </span>
        {title}
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {safeBlocks.map((block, index) => renderBlock(block, index))}
      </div>
    </section>
  );
}
