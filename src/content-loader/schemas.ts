import { z } from "zod";
import { isAllowedEmbedTarget } from "@/domain";

export const DISALLOWED_EMBED_MESSAGE = "Domínio ou caminho de embed não permitido.";

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const httpsUrlSchema = z.string().trim().refine(isHttpsUrl, "Deve ser uma URL HTTPS válida.");

export const embedSchema = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("tableau"), url: z.string().trim().min(1, "URL obrigatória.") }),
    z.object({ kind: z.literal("streamlit"), url: z.string().trim().min(1, "URL obrigatória.") }),
    z.object({ kind: z.literal("html"), path: z.string().trim().min(1, "Caminho obrigatório.") }),
    z.object({ kind: z.literal("link"), url: z.string().trim().min(1, "URL obrigatória.") }),
  ])
  .superRefine((embed, ctx) => {
    if (!isAllowedEmbedTarget(embed)) {
      const targetField = embed.kind === "html" ? "path" : "url";
      ctx.addIssue({
        code: "custom",
        path: [targetField],
        message: DISALLOWED_EMBED_MESSAGE,
      });
    }
  });

export const projectMetaSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug deve conter apenas letras minúsculas, números e hífens.",
    ),
  date: z.string().trim().refine(isValidCalendarDate, "Data inválida; use o formato AAAA-MM-DD."),
  tags: z
    .array(z.string().trim().min(1, "Tag não pode ser vazia."))
    .min(1, "Informe pelo menos uma tag."),
  stack: z.array(z.string().trim().min(1, "Item de stack não pode ser vazio.")).default([]),
  cover: z.string().trim().min(1, "Capa obrigatória."),
  github: httpsUrlSchema.optional(),
  kaggle: httpsUrlSchema.optional(),
  embed: embedSchema.optional(),
  isExample: z.boolean().optional(),
});

export const projectTextSchema = z.object({
  title: z.string().trim().min(1, "Título obrigatório."),
  summary60: z.string().trim().min(1, "Resumo de 60 segundos obrigatório."),
  body: z.string().trim().min(1, "Conteúdo do estudo de caso obrigatório."),
});

export type ValidatedProjectMeta = z.infer<typeof projectMetaSchema>;

export function formatZodIssue(issue: { path: readonly PropertyKey[]; message: string }): {
  field: string | undefined;
  detail: string;
} {
  const field = issue.path.length > 0 ? issue.path.map(String).join(".") : undefined;
  return { field, detail: issue.message };
}
