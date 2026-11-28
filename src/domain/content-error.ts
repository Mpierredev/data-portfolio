export type ContentErrorCode =
  | "MISSING_FILE"
  | "INVALID_JSON"
  | "INVALID_SCHEMA"
  | "MISSING_LOCALE"
  | "DUPLICATE_SLUG"
  | "DISALLOWED_EMBED_DOMAIN"
  | "INVALID_FRONTMATTER";

export interface ContentErrorParams {
  code: ContentErrorCode;
  filePath: string;
  detail: string;
  field?: string;
}

export class ContentError extends Error {
  readonly code: ContentErrorCode;
  readonly filePath: string;
  readonly field?: string;

  constructor({ code, filePath, detail, field }: ContentErrorParams) {
    const fieldLabel = field ? `, campo "${field}"` : "";
    super(`Erro de conteúdo (${code}) em "${filePath}"${fieldLabel}: ${detail}`);
    this.name = "ContentError";
    this.code = code;
    this.filePath = filePath;
    if (field !== undefined) {
      this.field = field;
    }
  }
}
