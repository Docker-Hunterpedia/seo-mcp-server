import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  fullAuditPrompt,
  generateFullAuditPrompt,
} from "./full-audit-prompt.js";
import {
  quickCheckPrompt,
  generateQuickCheckPrompt,
} from "./quick-check-prompt.js";
import {
  frameworkAuditPrompt,
  generateFrameworkAuditPrompt,
} from "./framework-audit-prompt.js";

/**
 * Register all SEO audit prompt templates with the MCP server.
 * These prompts provide pre-built workflows for common SEO tasks.
 */
export function registerPrompts(server: McpServer): void {
  // Full SEO Audit Prompt
  server.prompt(
    fullAuditPrompt.name,
    fullAuditPrompt.description,
    {
      url: z.string().url().describe("The URL to audit"),
      includePerformance: z
        .boolean()
        .optional()
        .describe("Include Core Web Vitals analysis (default: true)"),
      includeAccessibility: z
        .boolean()
        .optional()
        .describe("Include WCAG accessibility check (default: true)"),
    },
    async (args: Record<string, unknown>) => {
      const url = args.url as string;

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: generateFullAuditPrompt(url),
            },
          },
        ],
      };
    },
  );

  // Quick SEO Check Prompt
  server.prompt(
    quickCheckPrompt.name,
    quickCheckPrompt.description,
    {
      url: z.string().url().describe("The URL to check"),
    },
    async (args: Record<string, unknown>) => {
      const url = args.url as string;

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: generateQuickCheckPrompt(url),
            },
          },
        ],
      };
    },
  );

  // Framework-Specific SEO Audit Prompt
  server.prompt(
    frameworkAuditPrompt.name,
    frameworkAuditPrompt.description,
    {
      url: z.string().url().describe("The URL to audit"),
      framework: z
        .enum(["nextjs", "nuxt", "sveltekit", "react", "vue", "auto"])
        .optional()
        .describe(
          'Framework type: "nextjs", "nuxt", "sveltekit", "react", "vue", or "auto" to detect (default: "auto")',
        ),
    },
    async (args: Record<string, unknown>) => {
      const url = args.url as string;
      const framework = (args.framework as string) || "auto";

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: generateFrameworkAuditPrompt(url, framework),
            },
          },
        ],
      };
    },
  );
}
