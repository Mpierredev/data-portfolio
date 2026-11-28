import { ContentError } from "@/domain";

export interface ParsedMdxDocument {
  frontmatter: Record<string, string>;
  body: string;
}

function stripOuterQuotes(value: string): string {
  if (value.length < 2) {
    return value;
  }
  const first = value[0];
  const last = value[value.length - 1];
  if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
    return value.slice(1, -1);
  }
  return value;
}

function parseFrontmatterLines(lines: readonly string[], filePath: string): Record<string, string> {
  const result: Record<string, string> = {};

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }
    const colonIndex = line.indexOf(":");
    if (colonIndex <= 0) {
      throw new ContentError({
        code: "INVALID_FRONTMATTER",
        filePath,
        detail: `Linha de frontmatter malformada: "${line}".`,
      });
    }
    const key = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1).trim();
    result[key] = stripOuterQuotes(rawValue);
  }

  return result;
}

export function parseMdxDocument(rawContent: string, filePath: string): ParsedMdxDocument {
  const lines = rawContent.replace(/\r\n/g, "\n").split("\n");
  if (lines[0]?.trim() !== "---") {
    throw new ContentError({
      code: "INVALID_FRONTMATTER",
      filePath,
      detail: "Bloco de frontmatter inicial '---' ausente.",
    });
  }

  const closingIndex = lines.findIndex((line, index) => index > 0 && line.trim() === "---");
  if (closingIndex === -1) {
    throw new ContentError({
      code: "INVALID_FRONTMATTER",
      filePath,
      detail: "Delimitador de fechamento '---' do frontmatter ausente.",
    });
  }

  const frontmatter = parseFrontmatterLines(lines.slice(1, closingIndex), filePath);
  const body = lines
    .slice(closingIndex + 1)
    .join("\n")
    .trim();

  return { frontmatter, body };
}
