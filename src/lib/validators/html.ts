import type {
  HeadingAnalysis,
  HeadingInfo,
  LinkInfo,
} from "../../types/seo.types.js";

/**
 * Extracts all meta tags from HTML using HTMLRewriter.
 */
export async function extractMetaTags(
  response: Response,
): Promise<Array<{ name: string; content: string }>> {
  const tags: Array<{ name: string; content: string }> = [];

  const rewriter = new HTMLRewriter().on("meta", {
    element(el: Element) {
      const name = el.getAttribute("name") || el.getAttribute("property");
      const content = el.getAttribute("content");
      if (name && content) {
        tags.push({ name, content });
      }
    },
  });

  await rewriter.transform(response).text();
  return tags;
}

/**
 * Extracts title tag from HTML.
 */
export async function extractTitle(response: Response): Promise<string | null> {
  let title: string | null = null;
  const chunks: string[] = [];

  const rewriter = new HTMLRewriter().on("title", {
    text(text: Text) {
      chunks.push(text.text);
      if (text.lastInTextNode) {
        title = chunks.join("");
      }
    },
  });

  await rewriter.transform(response).text();
  return title;
}

/**
 * Extracts heading structure from HTML.
 */
export async function extractHeadings(html: string): Promise<HeadingAnalysis> {
  const headings: HeadingInfo[] = [];
  const headingRegex = /<h([1-6])[^>]*>(.*?)<\/h\1>/gis;
  let match;

  while ((match = headingRegex.exec(html)) !== null) {
    const level = parseInt(match[1]);
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    headings.push({ level, text });
  }

  const hasH1 = headings.some((h) => h.level === 1);
  const multipleH1 = headings.filter((h) => h.level === 1).length > 1;

  const hierarchyValid = validateHeadingHierarchy(headings);
  const issues: string[] = [];

  if (!hasH1) {
    issues.push("Missing H1 tag - important for SEO");
  }
  if (multipleH1) {
    issues.push("Multiple H1 tags detected - should have exactly one H1");
  }
  if (!hierarchyValid) {
    issues.push(
      "Heading hierarchy is invalid - levels should follow logical order",
    );
  }

  return {
    headings,
    hasH1,
    multipleH1,
    hierarchyValid,
    issues,
  };
}

/**
 * Validates heading hierarchy for proper SEO structure.
 */
function validateHeadingHierarchy(headings: HeadingInfo[]): boolean {
  let currentLevel = 0;

  for (const heading of headings) {
    if (heading.level > currentLevel + 1) {
      return false;
    }
    if (heading.level < currentLevel) {
      currentLevel = heading.level;
    }
  }

  return true;
}

/**
 * Extracts canonical URL from HTML.
 */
export async function extractCanonical(
  response: Response,
): Promise<string | null> {
  let canonical: string | null = null;

  const rewriter = new HTMLRewriter().on(
    "link[rel='canonical'], link[rel=\"canonical\"]",
    {
      element(el: Element) {
        canonical = el.getAttribute("href");
      },
    },
  );

  await rewriter.transform(response).text();
  return canonical;
}

/**
 * Extracts viewport meta tag content.
 */
export async function extractViewport(
  response: Response,
): Promise<string | null> {
  let viewport: string | null = null;

  const rewriter = new HTMLRewriter().on(
    "meta[name='viewport'], meta[name=\"viewport\"]",
    {
      element(el: Element) {
        viewport = el.getAttribute("content");
      },
    },
  );

  await rewriter.transform(response).text();
  return viewport;
}

/**
 * Extracts charset from HTML.
 */
export async function extractCharset(
  response: Response,
): Promise<string | null> {
  let charset: string | null = null;

  const rewriter = new HTMLRewriter().on(
    "meta[charset], meta[http-equiv='content-type'], meta[http-equiv=\"content-type\"]",
    {
      element(el: Element) {
        const content = el.getAttribute("content");
        if (content) {
          const charsetMatch = content.match(/charset=([^;]+)/i);
          if (charsetMatch) {
            charset = charsetMatch[1];
          }
        }
      },
    },
  );

  await rewriter.transform(response).text();
  return charset;
}

/**
 * Extracts all JSON-LD structured data from HTML.
 */
export function extractJsonLd(
  html: string,
): Array<{ type: string; data: string; valid: boolean }> {
  const results: Array<{ type: string; data: string; valid: boolean }> = [];
  const scriptRegex =
    /<script\s+type=["']application\/ld\+json["']\s*>(.*?)<\/script>/gis;
  let match;

  while ((match = scriptRegex.exec(html)) !== null) {
    const jsonData = match[1];

    try {
      const parsed = JSON.parse(jsonData);

      let type = "unknown";
      if (Array.isArray(parsed)) {
        type = parsed[0]?.["@type"] || parsed[0]?.["@context"] || "array";
      } else if (typeof parsed === "object") {
        type = parsed["@type"] || parsed["@context"] || "object";
      }

      results.push({ type, data: jsonData, valid: true });
    } catch {
      results.push({ type: "invalid", data: jsonData, valid: false });
    }
  }

  return results;
}

/**
 * Extracts images and checks for alt text.
 */
export async function extractImagesWithAlt(
  html: string,
): Promise<Array<{ src: string; alt: string; hasAlt: boolean }>> {
  const images: Array<{ src: string; alt: string; hasAlt: boolean }> = [];
  const imgRegex = /<img[^>]*>/gis;
  let match;

  while ((match = imgRegex.exec(html)) !== null) {
    const imgTag = match[0];
    const srcMatch = imgTag.match(/src=["']([^"']*)["']/i);
    const altMatch = imgTag.match(/alt=["']([^"']*)["']/i);

    const src = srcMatch ? srcMatch[1] : "";
    const alt = altMatch ? altMatch[1] : "";
    const hasAlt = altMatch !== null && alt !== "";

    images.push({ src, alt, hasAlt });
  }

  return images;
}

/**
 * Extracts links from HTML for internal/external analysis.
 */
export function extractLinks(html: string): Array<LinkInfo> {
  const links: Array<LinkInfo> = [];
  const linkRegex = /<a\s+[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gis;
  let match;

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    const text = match[2].replace(/<[^>]+>/g, "").trim();

    const isExternal = /^(https?:)?\/\/|^[a-z]+:/i.test(href);
    const relMatch = match[0].match(/rel=["']([^"']*)["']/i);
    const rel = relMatch ? relMatch[1] : undefined;
    const isNofollow = rel?.toLowerCase().includes("nofollow") ?? false;

    links.push({ href, text, rel, isExternal, isNofollow });
  }

  return links;
}

/**
 * Checks for semantic HTML elements.
 */
export function checkSemanticHTML(html: string): {
  hasNav: boolean;
  hasMain: boolean;
  hasArticle: boolean;
  hasSection: boolean;
  hasAside: boolean;
  hasFooter: boolean;
  hasHeader: boolean;
} {
  return {
    hasNav: /<nav\b/i.test(html),
    hasMain: /<main\b/i.test(html),
    hasArticle: /<article\b/i.test(html),
    hasSection: /<section\b/i.test(html),
    hasAside: /<aside\b/i.test(html),
    hasFooter: /<footer\b/i.test(html),
    hasHeader: /<header\b/i.test(html),
  };
}

/**
 * Checks for language attribute on html element.
 */
export function checkLanguageAttribute(html: string): {
  hasLang: boolean;
  langValue: string | null;
} {
  const langMatch = html.match(/<html[^>]*\s+lang=["']([^"']*)["']/i);
  const hasLang = langMatch !== null;
  const langValue = hasLang ? langMatch[1] : null;

  return { hasLang, langValue };
}

/**
 * Calculates text readability score (Flesch-Kincaid simplified).
 */
export function calculateReadability(text: string): {
  score: number;
  level: string;
} {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);

  if (words.length === 0 || sentences.length === 0) {
    return { score: 0, level: "Unable to calculate" };
  }

  const avgWordsPerSentence = words.length / sentences.length;
  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
  const avgSyllablesPerWord = syllables / words.length;

  const score =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;

  let level = "Very Difficult";
  if (score >= 90) level = "Very Easy";
  else if (score >= 80) level = "Easy";
  else if (score >= 70) level = "Fairly Easy";
  else if (score >= 60) level = "Standard";
  else if (score >= 50) level = "Fairly Difficult";
  else if (score >= 30) level = "Difficult";

  return { score, level };
}

/**
 * Counts syllables in a word (simplified heuristic).
 */
function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;

  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  word = word.replace(/^y/, "");
  const matches = word.match(/[aeiouy]{1,2}/g);
  const syllables = matches ? matches.length : 1;

  return Math.min(Math.max(syllables, 1), word.length);
}
