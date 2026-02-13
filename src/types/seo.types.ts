export type Framework =
  | "nextjs"
  | "nuxt"
  | "sveltekit"
  | "react"
  | "vue"
  | "angular"
  | "gatsby"
  | "remix"
  | "generic";

export interface MetaTag {
  name: string;
  content: string;
}

export interface HeadingInfo {
  level: number;
  text: string;
}

export interface HeadingAnalysis {
  headings: HeadingInfo[];
  hasH1: boolean;
  multipleH1: boolean;
  hierarchyValid: boolean;
  issues: string[];
}

export interface LinkInfo {
  href: string;
  text: string;
  rel?: string;
  isExternal: boolean;
  isNofollow: boolean;
}

export interface StructuredDataItem {
  type: string;
  raw: string;
  valid: boolean;
  errors: string[];
}

export interface TechnicalSeoResult {
  canonical: string | null;
  robots: string | null;
  hreflang: Array<{ lang: string; href: string }>;
  viewport: string | null;
  charset: string | null;
}

export interface PerformanceHints {
  largeImages: Array<{ src: string; issue: string }>;
  renderBlocking: Array<{ src: string; type: string }>;
  missingLazyLoad: number;
  inlineStyleBytes: number;
  inlineScriptBytes: number;
}

export interface AccessibilityResult {
  missingAltText: number;
  missingAriaLabels: number;
  emptyLinks: number;
  emptyButtons: number;
  missingLangAttribute: boolean;
  formIssues: number;
}

export interface PromptArgument {
  name: string;
  description: string;
  required: boolean;
}

export interface Prompt {
  name: string;
  description: string;
  arguments: PromptArgument[];
}
