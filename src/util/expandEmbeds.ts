import { findUnrendered } from "./findUnrendered";

/** The markdown an embed shows, and the path of the note it's in */
export interface EmbeddedText {
  text: string;
  path: string;
}

/**
 * Reads what an embed link points to, or null when it can't be read aloud
 * (missing note, image, PDF, and so on). `sourcePath` is the note containing
 * the link when that is itself an embedded note, since links such as
 * `#heading` and relative paths are relative to it.
 */
export type EmbedLookup = (
  link: string,
  sourcePath?: string,
) => Promise<EmbeddedText | null>;

/** An embed in a text, with the text it should be read as */
export interface ResolvedEmbed {
  /** offset of the embed's `!` in the text */
  from: number;
  /** offset just after the embed's closing `]]` */
  to: number;
  /** the embedded markdown */
  text: string;
}

// Escaped characters match too, without a link, so that \![[text]] isn't an embed
const EMBED_PATTERN = /\\.|!\[\[([^[\]\n]+)\]\]/g;

/** The text's ![[embeds]], skipping any inside code or comments */
function embedMatches(text: string): RegExpMatchArray[] {
  const unrendered = findUnrendered(text);
  return [...text.matchAll(EMBED_PATTERN)].filter(
    (match) =>
      match[1] !== undefined &&
      !unrendered.some(
        ({ from, to }) => match.index! >= from && match.index! < to,
      ),
  );
}

/** Identifies the note, heading, or block that a link was resolved to */
function targetKey(link: string, path: string): string {
  const [, subpath = ""] = link.split("|")[0].split(/#(.*)/);
  return `${path}#${subpath.trim().toLowerCase()}`;
}

/** Finds the ![[embeds]] in a text and resolves each through the lookup */
export async function expandEmbeds(
  text: string,
  lookup: EmbedLookup,
): Promise<ResolvedEmbed[]> {
  const embeds: ResolvedEmbed[] = [];
  for (const match of embedMatches(text)) {
    const embedded = await lookup(match[1]);
    if (embedded) {
      embeds.push({
        from: match.index!,
        to: match.index! + match[0].length,
        text: await inlineEmbeds(
          embedded,
          lookup,
          new Set([targetKey(match[1], embedded.path)]),
        ),
      });
    }
  }
  return embeds;
}

/**
 * Replaces each resolvable embed in an embedded text with its (recursively
 * expanded) text. `ancestors` holds the targets being expanded around this text,
 * so an embed that leads back to one of them is dropped instead of recursing
 * forever.
 */
async function inlineEmbeds(
  { text, path }: EmbeddedText,
  lookup: EmbedLookup,
  ancestors: Set<string>,
): Promise<string> {
  let output = "";
  let lastIndex = 0;
  for (const match of embedMatches(text)) {
    output += text.slice(lastIndex, match.index);
    lastIndex = match.index! + match[0].length;
    const embedded = await lookup(match[1], path);
    if (!embedded) {
      output += match[0];
      continue;
    }
    const key = targetKey(match[1], embedded.path);
    if (!ancestors.has(key)) {
      output += await inlineEmbeds(
        embedded,
        lookup,
        new Set([...ancestors, key]),
      );
    }
  }
  return output + text.slice(lastIndex);
}
