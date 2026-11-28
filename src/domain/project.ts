import type { Embed } from "./embed";
import type { Locale } from "./locale";

export interface ProjectMeta {
  slug: string;
  date: string;
  tags: readonly string[];
  stack: readonly string[];
  cover: string;
  github?: string;
  kaggle?: string;
  embed?: Embed;
  isExample?: boolean;
}

export interface ProjectText {
  title: string;
  summary60: string;
  body: string;
}

export interface Project {
  meta: ProjectMeta;
  texts: Record<Locale, ProjectText>;
}

export function sortProjectsByDateDesc(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const dateComparison = b.meta.date.localeCompare(a.meta.date);
    if (dateComparison !== 0) {
      return dateComparison;
    }
    return a.meta.slug.localeCompare(b.meta.slug);
  });
}

export function getProjectCoverPath(meta: Pick<ProjectMeta, "slug" | "cover">): string {
  return `/project-assets/${meta.slug}/${meta.cover}`;
}
