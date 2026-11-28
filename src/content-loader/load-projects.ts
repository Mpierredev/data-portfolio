import fs from "node:fs";
import path from "node:path";
import {
  ContentError,
  LOCALES,
  sortProjectsByDateDesc,
  type Locale,
  type Project,
  type ProjectMeta,
  type ProjectText,
} from "@/domain";
import { parseMdxDocument } from "./frontmatter";
import {
  DISALLOWED_EMBED_MESSAGE,
  formatZodIssue,
  projectMetaSchema,
  projectTextSchema,
  type ValidatedProjectMeta,
} from "./schemas";

export const DEFAULT_PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

function toProjectMeta(validated: ValidatedProjectMeta): ProjectMeta {
  const meta: ProjectMeta = {
    slug: validated.slug,
    date: validated.date,
    tags: validated.tags,
    stack: validated.stack,
    cover: validated.cover,
  };
  if (validated.github !== undefined) meta.github = validated.github;
  if (validated.kaggle !== undefined) meta.kaggle = validated.kaggle;
  if (validated.embed !== undefined) meta.embed = validated.embed;
  if (validated.isExample !== undefined) meta.isExample = validated.isExample;
  return meta;
}

function readMetaFile(projectDir: string, dirName: string): ProjectMeta {
  const metaPath = path.join(projectDir, "meta.json");
  if (!fs.existsSync(metaPath)) {
    throw new ContentError({
      code: "MISSING_FILE",
      filePath: metaPath,
      detail: "Arquivo meta.json ausente.",
    });
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
  } catch {
    throw new ContentError({
      code: "INVALID_JSON",
      filePath: metaPath,
      detail: "JSON inválido em meta.json.",
    });
  }

  const parsed = projectMetaSchema.safeParse(rawJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const { field, detail } = firstIssue
      ? formatZodIssue(firstIssue)
      : { field: undefined, detail: "Metadados inválidos." };
    const code = detail === DISALLOWED_EMBED_MESSAGE ? "DISALLOWED_EMBED_DOMAIN" : "INVALID_SCHEMA";
    throw new ContentError({ code, filePath: metaPath, field, detail });
  }

  if (parsed.data.slug !== dirName) {
    throw new ContentError({
      code: "INVALID_SCHEMA",
      filePath: metaPath,
      field: "slug",
      detail: `O slug "${parsed.data.slug}" deve coincidir com o nome da pasta "${dirName}".`,
    });
  }

  return toProjectMeta(parsed.data);
}

function assertCoverExists(projectDir: string, coverFile: string): void {
  const coverPath = path.join(projectDir, coverFile);
  if (!fs.existsSync(coverPath) || !fs.statSync(coverPath).isFile()) {
    throw new ContentError({
      code: "MISSING_FILE",
      filePath: coverPath,
      field: "cover",
      detail: `Arquivo de capa "${coverFile}" não encontrado.`,
    });
  }
}

function readLocaleText(projectDir: string, locale: Locale): ProjectText {
  const mdxPath = path.join(projectDir, `${locale}.mdx`);
  if (!fs.existsSync(mdxPath)) {
    throw new ContentError({
      code: "MISSING_LOCALE",
      filePath: mdxPath,
      field: locale,
      detail: `Arquivo do idioma "${locale}" ausente.`,
    });
  }

  const rawContent = fs.readFileSync(mdxPath, "utf-8");
  const { frontmatter, body } = parseMdxDocument(rawContent, mdxPath);
  const parsed = projectTextSchema.safeParse({
    title: frontmatter.title,
    summary60: frontmatter.summary60,
    body,
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const { field, detail } = firstIssue
      ? formatZodIssue(firstIssue)
      : { field: undefined, detail: "Texto do projeto inválido." };
    throw new ContentError({ code: "INVALID_SCHEMA", filePath: mdxPath, field, detail });
  }

  return parsed.data;
}

function loadProjectFromDir(projectDir: string, dirName: string): Project {
  const meta = readMetaFile(projectDir, dirName);
  assertCoverExists(projectDir, meta.cover);

  const texts: Record<Locale, ProjectText> = {
    pt: readLocaleText(projectDir, LOCALES[0]),
    en: readLocaleText(projectDir, LOCALES[1]),
  };

  return { meta, texts };
}

export function loadAllProjects(projectsDir = DEFAULT_PROJECTS_DIR): Project[] {
  if (!fs.existsSync(/*turbopackIgnore: true*/ projectsDir)) {
    throw new ContentError({
      code: "MISSING_FILE",
      filePath: projectsDir,
      detail: "Diretório de projetos não encontrado.",
    });
  }

  const entries = fs.readdirSync(/*turbopackIgnore: true*/ projectsDir, { withFileTypes: true });
  const seenSlugs = new Set<string>();
  const projects: Project[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) {
      continue;
    }
    const projectDir = path.join(/*turbopackIgnore: true*/ projectsDir, entry.name);
    const project = loadProjectFromDir(projectDir, entry.name);
    if (seenSlugs.has(project.meta.slug)) {
      throw new ContentError({
        code: "DUPLICATE_SLUG",
        filePath: path.join(projectDir, "meta.json"),
        field: "slug",
        detail: `Slug duplicado "${project.meta.slug}".`,
      });
    }
    seenSlugs.add(project.meta.slug);
    projects.push(project);
  }

  return sortProjectsByDateDesc(projects);
}

export interface ProjectAsset {
  data: Buffer;
  contentType: string;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

function getAssetContentType(filename: string): string {
  const extension = path.extname(filename).toLowerCase();
  return MIME_BY_EXTENSION[extension] ?? "application/octet-stream";
}

export function loadProjectBySlug(
  slug: string,
  projectsDir = DEFAULT_PROJECTS_DIR,
): Project | null {
  const projects = loadAllProjects(projectsDir);
  return projects.find((project) => project.meta.slug === slug) ?? null;
}

export function readProjectCoverAsset(
  slug: string,
  filename: string,
  projectsDir = DEFAULT_PROJECTS_DIR,
): ProjectAsset | null {
  const project = loadProjectBySlug(slug, projectsDir);
  if (!project || project.meta.cover !== filename) {
    return null;
  }

  const coverPath = path.join(
    /*turbopackIgnore: true*/ projectsDir,
    project.meta.slug,
    project.meta.cover,
  );
  return {
    data: fs.readFileSync(/*turbopackIgnore: true*/ coverPath),
    contentType: getAssetContentType(filename),
  };
}
