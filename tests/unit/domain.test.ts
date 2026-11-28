import { describe, expect, it } from "vitest";
import {
  ContentError,
  DEFAULT_LOCALE,
  LOCALES,
  getProjectCoverPath,
  isAllowedEmbedTarget,
  isInteractiveIframeEmbed,
  isLocale,
  requiresHibernationNotice,
  sortProjectsByDateDesc,
  type Project,
} from "@/domain";

function makeProject(slug: string, date: string): Project {
  return {
    meta: {
      slug,
      date,
      tags: ["dados"],
      stack: ["SQL"],
      cover: "cover.webp",
    },
    texts: {
      pt: { title: `Projeto ${slug}`, summary60: "Resumo PT", body: "Corpo PT" },
      en: { title: `Project ${slug}`, summary60: "Summary EN", body: "Body EN" },
    },
  };
}

describe("locale domain rules", () => {
  it("recognizes valid locales and rejects unknown values", () => {
    expect(LOCALES).toEqual(["pt", "en"]);
    expect(DEFAULT_LOCALE).toBe("pt");
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("es")).toBe(false);
    expect(isLocale("")).toBe(false);
  });
});

describe("embed domain rules", () => {
  it("allows valid tableau, streamlit, html, and link targets", () => {
    expect(
      isAllowedEmbedTarget({
        kind: "tableau",
        url: "https://public.tableau.com/views/Sales/Dashboard",
      }),
    ).toBe(true);
    expect(
      isAllowedEmbedTarget({
        kind: "streamlit",
        url: "https://meu-app.streamlit.app/?embed=true",
      }),
    ).toBe(true);
    expect(isAllowedEmbedTarget({ kind: "html", path: "/embeds/report.html" })).toBe(true);
    expect(isAllowedEmbedTarget({ kind: "html", path: "/embeds/report.htm?v=1" })).toBe(true);
    expect(isAllowedEmbedTarget({ kind: "link", url: "https://example.com/demo" })).toBe(true);
  });

  it("rejects disallowed hosts, non-https URLs, malformed URLs, and invalid local paths", () => {
    expect(isAllowedEmbedTarget({ kind: "tableau", url: "https://evil.example.com/views/x" })).toBe(
      false,
    );
    expect(
      isAllowedEmbedTarget({ kind: "tableau", url: "http://public.tableau.com/views/x" }),
    ).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "tableau", url: "not-a-url" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "streamlit", url: "https://streamlit.app/" })).toBe(false);
    expect(
      isAllowedEmbedTarget({ kind: "streamlit", url: "https://app.streamlit.app.evil.com/" }),
    ).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "html", path: "../secret.html" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "html", path: "//evil.com/x.html" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "html", path: "relative/page.html" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "html", path: "/embeds/page.txt" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "html", path: "/embeds/https://evil.html" })).toBe(false);
    expect(isAllowedEmbedTarget({ kind: "link", url: "http://example.com" })).toBe(false);
  });

  it("identifies hibernation notice and interactive iframe requirements", () => {
    expect(requiresHibernationNotice({ kind: "streamlit", url: "https://a.streamlit.app" })).toBe(
      true,
    );
    expect(requiresHibernationNotice({ kind: "tableau", url: "https://public.tableau.com" })).toBe(
      false,
    );
    expect(isInteractiveIframeEmbed({ kind: "link", url: "https://example.com" })).toBe(false);
    expect(isInteractiveIframeEmbed({ kind: "html", path: "/embeds/a.html" })).toBe(true);
  });
});

describe("project sorting and ContentError", () => {
  it("sorts projects by date descending and breaks ties by slug without mutating input", () => {
    const oldest = makeProject("alfa", "2025-01-10");
    const tieB = makeProject("zeta", "2026-05-01");
    const tieA = makeProject("beta", "2026-05-01");
    const input = [oldest, tieB, tieA];

    const sorted = sortProjectsByDateDesc(input);

    expect(sorted.map((item) => item.meta.slug)).toEqual(["beta", "zeta", "alfa"]);
    expect(input.map((item) => item.meta.slug)).toEqual(["alfa", "zeta", "beta"]);
  });

  it("formats ContentError in Portuguese with file path and optional field", () => {
    const withField = new ContentError({
      code: "INVALID_SCHEMA",
      filePath: "content/projects/demo/meta.json",
      field: "date",
      detail: "Formato inválido.",
    });
    const withoutField = new ContentError({
      code: "MISSING_FILE",
      filePath: "content/projects/demo/meta.json",
      detail: "Arquivo ausente.",
    });

    expect(withField.name).toBe("ContentError");
    expect(withField.code).toBe("INVALID_SCHEMA");
    expect(withField.field).toBe("date");
    expect(withField.message).toContain("content/projects/demo/meta.json");
    expect(withField.message).toContain('campo "date"');
    expect(withoutField.field).toBeUndefined();
    expect(withoutField.message).not.toContain("campo");
  });

  it("builds static asset paths for project covers", () => {
    expect(getProjectCoverPath({ slug: "vendas-2023", cover: "cover.webp" })).toBe(
      "/project-assets/vendas-2023/cover.webp",
    );
  });
});
