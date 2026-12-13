import Link from "next/link";
import type { ReactNode } from "react";
import { isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "../[slug]/reader.module.css";

interface MarkdownContentProps {
  content: string;
}

interface ResolvedHref {
  href: string;
  external: boolean;
  hashOnly: boolean;
}

function nodeToText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeToText).join("");
  }
  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };
    return nodeToText(props.children);
  }
  return "";
}

function slugifyHeading(text: string): string {
  const value = text
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");

  return value || "seccion";
}

function resolveHref(href: string | undefined): ResolvedHref {
  if (!href) {
    return { href: "#", external: false, hashOnly: true };
  }
  if (href.startsWith("#")) {
    return { href, external: false, hashOnly: true };
  }
  if (
    /^[a-z][a-z0-9+.-]*:/i.test(href) ||
    href.startsWith("//")
  ) {
    return { href, external: true, hashOnly: false };
  }
  if (href.startsWith("/")) {
    return { href, external: false, hashOnly: false };
  }

  const [pathPart, hash] = href.split("#");
  if (/\.md$/i.test(pathPart)) {
    const fileName = pathPart.split("/").pop() ?? pathPart;
    const slug = fileName.replace(/\.md$/i, "").toLowerCase();
    return {
      href: `/docs/${slug}${hash ? `#${hash}` : ""}`,
      external: false,
      hashOnly: false,
    };
  }

  return { href, external: false, hashOnly: false };
}

export default function MarkdownContent({ content }: MarkdownContentProps) {
  const usedIds = new Set<string>();

  const heading = (level: 1 | 2 | 3 | 4 | 5 | 6) => {
    const Tag = `h${level}` as
      | "h1"
      | "h2"
      | "h3"
      | "h4"
      | "h5"
      | "h6";

    return function Heading({ children }: { children?: ReactNode }) {
      const baseId = slugifyHeading(nodeToText(children));
      let id = baseId;
      let duplicate = 1;

      while (usedIds.has(id)) {
        id = `${baseId}-${duplicate}`;
        duplicate += 1;
      }
      usedIds.add(id);

      return <Tag id={id}>{children}</Tag>;
    };
  };

  const components: Components = {
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    a({ href, children, title }) {
      const resolved = resolveHref(href);

      if (resolved.external) {
        return (
          <a
            href={resolved.href}
            title={title}
            target="_blank"
            rel="noopener noreferrer"
          >
            {children}
          </a>
        );
      }

      if (resolved.hashOnly) {
        return (
          <a href={resolved.href} title={title}>
            {children}
          </a>
        );
      }

      return (
        <Link href={resolved.href} title={title}>
          {children}
        </Link>
      );
    },
    table({ children }) {
      return (
        <div className={styles.tableWrap}>
          <table>{children}</table>
        </div>
      );
    },
    img({ src, alt }) {
      if (!src) {
        return null;
      }
      return (
        // Las imágenes vienen del Markdown y no tienen dimensiones conocidas.
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.markdownImage} src={src} alt={alt ?? ""} />
      );
    },
  };

  return (
    <div className={styles.markdown}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

export { resolveHref, slugifyHeading };
