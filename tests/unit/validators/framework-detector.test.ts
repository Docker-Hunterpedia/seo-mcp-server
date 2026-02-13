import { describe, it, expect } from "vitest";
import {
  detectFramework,
  getFrameworkRecommendations,
} from "../../../src/lib/validators/framework-detector.js";
import { readFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, "..", "..", "fixtures", name), "utf-8");
}

describe("Framework Detector", () => {
  describe("detectFramework", () => {
    it("detects Next.js with __NEXT_DATA__", async () => {
      const html = '<script id="__NEXT_DATA__">{"props":{}}</script>';
      const result = await detectFramework(html);
      expect(result).toBe("nextjs");
    });

    it("detects Next.js with /_next/ scripts", async () => {
      const html = '<script src="/_next/static/chunks/main.js"></script>';
      const result = await detectFramework(html);
      expect(result).toBe("nextjs");
    });

    it("detects Nuxt with __NUXT__", async () => {
      const html = "<script>window.__NUXT__={}</script>";
      const result = await detectFramework(html);
      expect(result).toBe("nuxt");
    });

    it("detects Nuxt with /_nuxt/ scripts", async () => {
      const html = '<script src="/_nuxt/app.js"></script>';
      const result = await detectFramework(html);
      expect(result).toBe("nuxt");
    });

    it("detects SvelteKit with __SVELTEKIT__", async () => {
      const html =
        '<script type="svelte-data" data-sveltekit-hydrate="1">window.__SVELTEKIT__={}</script>';
      const result = await detectFramework(html);
      expect(result).toBe("sveltekit");
    });

    it("detects SvelteKit with /_sveltekit/ scripts", async () => {
      const html = '<script src="/_sveltekit/start.js"></script>';
      const result = await detectFramework(html);
      expect(result).toBe("sveltekit");
    });

    it("detects React with data-reactroot", async () => {
      const html = "<div data-reactroot></div>";
      const result = await detectFramework(html);
      expect(result).toBe("react");
    });

    it("detects React with __react_", async () => {
      const html = "<script>const __react_internal={}</script>";
      const result = await detectFramework(html);
      expect(result).toBe("react");
    });

    it("detects Vue with data-v-", async () => {
      const html = "<div data-v-12345678></div>";
      const result = await detectFramework(html);
      expect(result).toBe("vue");
    });

    it("detects Vue with data-vue", async () => {
      const html = '<div data-vue-server-rendered="true"></div>';
      const result = await detectFramework(html);
      expect(result).toBe("vue");
    });

    it("detects Angular with ng-version", async () => {
      const html = '<app-root ng-version="17.0.0"></app-root>';
      const result = await detectFramework(html);
      expect(result).toBe("angular");
    });

    it("detects Angular with ng-app", async () => {
      const html = '<div ng-app="myApp"></div>';
      const result = await detectFramework(html);
      expect(result).toBe("angular");
    });

    it("detects Gatsby with __GATSBY__", async () => {
      const html = "<script>window.__GATSBY__={}</script>";
      const result = await detectFramework(html);
      expect(result).toBe("gatsby");
    });

    it("detects Gatsby with /gatsby/", async () => {
      const html = '<link rel="stylesheet" href="/gatsby/styles.css">';
      const result = await detectFramework(html);
      expect(result).toBe("gatsby");
    });

    it("detects Remix with __REMIX__", async () => {
      const html = "<script>window.__REMIX__={}</script>";
      const result = await detectFramework(html);
      expect(result).toBe("remix");
    });

    it("detects Remix with /remix/", async () => {
      const html = '<script src="/remix/build.js"></script>';
      const result = await detectFramework(html);
      expect(result).toBe("remix");
    });

    it("returns generic for plain HTML", async () => {
      const html = "<html><body><h1>Hello World</h1></body></html>";
      const result = await detectFramework(html);
      expect(result).toBe("generic");
    });

    it("returns generic for empty string", async () => {
      const result = await detectFramework("");
      expect(result).toBe("generic");
    });

    it("detects Next.js from nextjs-page.html fixture", async () => {
      const html = loadFixture("nextjs-page.html");
      const result = await detectFramework(html);
      expect(result).toBe("nextjs");
    });

    it("detects generic from valid-page.html fixture", async () => {
      const html = loadFixture("valid-page.html");
      const result = await detectFramework(html);
      expect(result).toBe("generic");
    });

    it("detects generic from broken-seo.html fixture", async () => {
      const html = loadFixture("broken-seo.html");
      const result = await detectFramework(html);
      expect(result).toBe("generic");
    });

    it("case insensitive detection works", async () => {
      const html1 = '<SCRIPT ID="__NEXT_DATA__">{}</SCRIPT>';
      const html2 = '<script src="/_NEXT/static/chunks/main.js"></script>';
      const result1 = await detectFramework(html1);
      const result2 = await detectFramework(html2);
      expect(result1).toBe("nextjs");
      expect(result2).toBe("nextjs");
    });
  });

  describe("getFrameworkRecommendations", () => {
    it("returns non-empty array for Next.js", () => {
      const recs = getFrameworkRecommendations("nextjs");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Next.js detected"))).toBe(
        true,
      );
    });

    it("returns non-empty array for Nuxt", () => {
      const recs = getFrameworkRecommendations("nuxt");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Nuxt detected"))).toBe(true);
    });

    it("returns non-empty array for React", () => {
      const recs = getFrameworkRecommendations("react");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("React detected"))).toBe(true);
    });

    it("returns non-empty array for Vue", () => {
      const recs = getFrameworkRecommendations("vue");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Vue detected"))).toBe(true);
    });

    it("returns non-empty array for Angular", () => {
      const recs = getFrameworkRecommendations("angular");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Angular detected"))).toBe(
        true,
      );
    });

    it("returns non-empty array for SvelteKit", () => {
      const recs = getFrameworkRecommendations("sveltekit");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("SvelteKit detected"))).toBe(
        true,
      );
    });

    it("returns non-empty array for Gatsby", () => {
      const recs = getFrameworkRecommendations("gatsby");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Gatsby detected"))).toBe(
        true,
      );
    });

    it("returns non-empty array for Remix", () => {
      const recs = getFrameworkRecommendations("remix");
      expect(recs.length).toBeGreaterThan(0);
      expect(recs.some((r) => r.message.includes("Remix detected"))).toBe(true);
    });

    it("returns non-empty array for generic HTML", () => {
      const recs = getFrameworkRecommendations("generic");
      expect(recs.length).toBeGreaterThan(0);
      expect(
        recs.some((r) => r.message.includes("Generic HTML detected")),
      ).toBe(true);
    });

    it("all recommendations have valid priority levels", () => {
      const frameworks = [
        "nextjs" as const,
        "nuxt" as const,
        "react" as const,
        "vue" as const,
        "angular" as const,
        "sveltekit" as const,
        "gatsby" as const,
        "remix" as const,
        "generic" as const,
      ];

      for (const framework of frameworks) {
        const recs = getFrameworkRecommendations(framework);
        recs.forEach((rec) => {
          expect(["high", "medium", "low"]).toContain(rec.priority);
        });
      }
    });
  });
});
