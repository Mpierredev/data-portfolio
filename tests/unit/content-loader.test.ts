import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  loadAllProjects,
  loadProjectBySlug,
  parseMdxDocument,
  readProjectCoverAsset,
} from "@/content-loader";
import { ContentError } from "@/domain";

const tempDirs: string[] = [];

function createTempProjectsRoot(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-content-test-"));
  tempDirs.push(root);
  return root;
}

function writeValidProject(
  root: string,
  slug: string,
  overrides?: {
    meta?: Record<string, unknown>;
    skipPt?: boolean;
    skipEn?: boolean;
    skipCover?: boolean;
    skipMeta?: boolean;
    rawMeta?: string;
    ptContent?: string;
    enContent?: string;
  },
): string {
  const dir = path.join(root, slug);
  fs.mkdirSync(dir, { recursive: true });

  if (!overrides?.skipMeta) {
    const metaContent =
      overrides?.rawMeta ??
      JSON.stringify({
        slug,
        date: "2026-10-15",
        tags: ["sql", "dados"],
        stack: ["Python"],
        cover: "cover.webp",
        ...overrides?.meta,
      });
    fs.writeFileSync(path.join(dir, "meta.json"), metaContent, "utf-8");
  }

  if (!overrides?.skipCover) {
    fs.writeFileSync(path.join(dir, "cover.webp"), Buffer.from("RIFF0000WEBP"));
  }

  if (!overrides?.skipPt) {
    fs.writeFileSync(
      path.join(dir, "pt.mdx"),
      overrides?.ptContent ?? "---\ntitle: Projeto PT\nsummary60: Resumo PT\n---\n\nCorpo PT\n",
      "utf-8",
    );
  }

  if (!overrides?.skipEn) {
    fs.writeFileSync(
      path.join(dir, "en.mdx"),
      overrides?.enContent ?? "---\ntitle: Project EN\nsummary60: Summary EN\n---\n\nBody EN\n",
      "utf-8",
    );
  }

  return dir;
}

function expectContentError(fn: () => unknown, expectedCode: string, expectedFragment?: string) {
  try {
    fn();
    expect.fail(`Expected ContentError(${expectedCode}) to be thrown.`);
  } catch (error) {
    expect(error).toBeInstanceOf(ContentError);
    const contentError = error as ContentError;
    expect(contentError.code).toBe(expectedCode);
    if (expectedFragment) {
      expect(contentError.message).toContain(expectedFragment);
    }
  }
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("content-loader with repository content", () => {
  it("loads the fictitious example project in both languages", () => {
    const projects = loadAllProjects();
    expect(projects.length).toBeGreaterThanOrEqual(1);

    const example = loadProjectBySlug("exemplo-ficticio");
    expect(example).not.toBeNull();
    expect(example?.meta.isExample).toBe(true);
    expect(example?.texts.pt.title.toLowerCase()).toContain("exemplo fictício");
    expect(example?.texts.en.title.toLowerCase()).toContain("fictitious example");
    expect(loadProjectBySlug("projeto-inexistente")).toBeNull();
  });
});

describe("content-loader validation and error handling", () => {
  it("throws MISSING_FILE when projects directory or meta.json or cover is absent", () => {
    expectContentError(() => loadAllProjects("/tmp/does-not-exist-portfolio-dir"), "MISSING_FILE");

    const rootNoMeta = createTempProjectsRoot();
    writeValidProject(rootNoMeta, "sem-meta", { skipMeta: true });
    expectContentError(() => loadAllProjects(rootNoMeta), "MISSING_FILE", "meta.json");

    const rootNoCover = createTempProjectsRoot();
    writeValidProject(rootNoCover, "sem-capa", { skipCover: true });
    expectContentError(() => loadAllProjects(rootNoCover), "MISSING_FILE", "cover");
  });

  it("throws MISSING_LOCALE when pt.mdx or en.mdx is missing", () => {
    const rootNoPt = createTempProjectsRoot();
    writeValidProject(rootNoPt, "sem-pt", { skipPt: true });
    expectContentError(() => loadAllProjects(rootNoPt), "MISSING_LOCALE", "pt.mdx");

    const rootNoEn = createTempProjectsRoot();
    writeValidProject(rootNoEn, "sem-en", { skipEn: true });
    expectContentError(() => loadAllProjects(rootNoEn), "MISSING_LOCALE", "en.mdx");
  });

  it("throws INVALID_JSON and INVALID_SCHEMA for malformed metadata", () => {
    const rootBadJson = createTempProjectsRoot();
    writeValidProject(rootBadJson, "json-quebrado", { rawMeta: "{ invalid" });
    expectContentError(() => loadAllProjects(rootBadJson), "INVALID_JSON", "meta.json");

    const rootBadDate = createTempProjectsRoot();
    writeValidProject(rootBadDate, "data-invalida", { meta: { date: "2026-02-30" } });
    expectContentError(() => loadAllProjects(rootBadDate), "INVALID_SCHEMA", "date");

    const rootEmptyTags = createTempProjectsRoot();
    writeValidProject(rootEmptyTags, "sem-tags", { meta: { tags: [] } });
    expectContentError(() => loadAllProjects(rootEmptyTags), "INVALID_SCHEMA", "tags");

    const rootSlugMismatch = createTempProjectsRoot();
    writeValidProject(rootSlugMismatch, "pasta-a", { meta: { slug: "outro-slug" } });
    expectContentError(() => loadAllProjects(rootSlugMismatch), "INVALID_SCHEMA", "slug");
  });

  it("throws DISALLOWED_EMBED_DOMAIN for unauthorized embed targets", () => {
    const rootBadTableau = createTempProjectsRoot();
    writeValidProject(rootBadTableau, "embed-ruim", {
      meta: { embed: { kind: "tableau", url: "https://evil.example.com/view" } },
    });
    expectContentError(() => loadAllProjects(rootBadTableau), "DISALLOWED_EMBED_DOMAIN", "embed");

    const rootBadHtml = createTempProjectsRoot();
    writeValidProject(rootBadHtml, "html-ruim", {
      meta: { embed: { kind: "html", path: "../secret.html" } },
    });
    expectContentError(() => loadAllProjects(rootBadHtml), "DISALLOWED_EMBED_DOMAIN", "embed");
  });

  it("throws INVALID_FRONTMATTER and INVALID_SCHEMA for invalid MDX documents", () => {
    expectContentError(() => parseMdxDocument("Sem frontmatter", "a.mdx"), "INVALID_FRONTMATTER");
    expectContentError(() => parseMdxDocument("---\ntitle: A\n", "a.mdx"), "INVALID_FRONTMATTER");
    expectContentError(
      () => parseMdxDocument("---\nlinha-sem-dois-pontos\n---\nCorpo", "a.mdx"),
      "INVALID_FRONTMATTER",
    );

    const rootEmptyBody = createTempProjectsRoot();
    writeValidProject(rootEmptyBody, "corpo-vazio", {
      ptContent: "---\ntitle: 'Titulo'\nsummary60: \"Resumo\"\n---\n   \n",
    });
    expectContentError(() => loadAllProjects(rootEmptyBody), "INVALID_SCHEMA", "body");
  });

  it("loads optional links omitted and sorts multiple valid projects by date descending", () => {
    const root = createTempProjectsRoot();
    writeValidProject(root, "antigo", { meta: { date: "2025-03-01" } });
    writeValidProject(root, "recente", {
      meta: {
        date: "2026-11-10",
        github: "https://github.com/Mpierredev/demo",
        kaggle: "https://www.kaggle.com/demo",
        embed: { kind: "streamlit", url: "https://demo-app.streamlit.app/?embed=true" },
      },
    });
    fs.mkdirSync(path.join(root, ".hidden-ignored"));

    const projects = loadAllProjects(root);
    expect(projects.map((project) => project.meta.slug)).toEqual(["recente", "antigo"]);
    expect(projects[1]?.meta.github).toBeUndefined();
    expect(projects[1]?.meta.kaggle).toBeUndefined();
    expect(projects[1]?.meta.embed).toBeUndefined();
    expect(projects[0]?.meta.github).toBe("https://github.com/Mpierredev/demo");
  });

  it("reads declared project cover assets and rejects unknown slugs or filenames", () => {
    const webpAsset = readProjectCoverAsset("exemplo-ficticio", "cover.webp");
    expect(webpAsset).not.toBeNull();
    expect(webpAsset?.contentType).toBe("image/webp");
    expect(webpAsset?.data.byteLength).toBeGreaterThan(0);

    expect(readProjectCoverAsset("exemplo-ficticio", "other.webp")).toBeNull();
    expect(readProjectCoverAsset("missing-slug", "cover.webp")).toBeNull();

    const root = createTempProjectsRoot();
    writeValidProject(root, "capa-png", { meta: { cover: "thumb.png" }, skipCover: true });
    fs.writeFileSync(path.join(root, "capa-png", "thumb.png"), Buffer.from("PNGDATA"));
    const pngAsset = readProjectCoverAsset("capa-png", "thumb.png", root);
    expect(pngAsset?.contentType).toBe("image/png");

    writeValidProject(root, "capa-bin", { meta: { cover: "thumb.bin" }, skipCover: true });
    fs.writeFileSync(path.join(root, "capa-bin", "thumb.bin"), Buffer.from("RAW"));
    const fallbackAsset = readProjectCoverAsset("capa-bin", "thumb.bin", root);
    expect(fallbackAsset?.contentType).toBe("application/octet-stream");
  });
});
