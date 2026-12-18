import { z } from "zod";
import type { ItemTypeFormValues } from "../../types/itemTypes";

const SLUG_REGEX = /^[a-z0-9-_]+$/;
const ATTRIBUTE_KEY_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

const attributeFieldRowSchema = z
  .object({
    key: z
      .string()
      .trim()
      .min(1, "Chave do atributo é obrigatória.")
      .regex(ATTRIBUTE_KEY_REGEX, "Use letras, números ou _ (iniciando por letra ou _)."),
    label: z.string().trim().min(1, "Rótulo do atributo é obrigatório."),
    type: z.enum(["string", "number", "boolean", "date", "enum"]),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1)),
  })
  .superRefine((row, ctx) => {
    if (row.type === "enum" && row.options.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Informe ao menos uma opção para atributos do tipo lista.",
        path: ["options"],
      });
    }
  });

export const itemTypeFormSchema: z.ZodType<ItemTypeFormValues, ItemTypeFormValues> = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Título deve ter ao menos 2 caracteres.")
      .max(120, "Título deve ter no máximo 120 caracteres."),
    slug: z
      .string()
      .trim()
      .min(2, "Slug deve ter ao menos 2 caracteres.")
      .max(80, "Slug deve ter no máximo 80 caracteres.")
      .regex(SLUG_REGEX, "Slug aceita apenas letras minúsculas, números, hífen e underscore."),
    description: z.string(),
    attributes: z.array(attributeFieldRowSchema),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    data.attributes.forEach((row, index) => {
      const normalizedKey = row.key.trim();
      if (!normalizedKey) return;
      if (seen.has(normalizedKey)) {
        ctx.addIssue({
          code: "custom",
          message: "Chave duplicada neste tipo de item.",
          path: ["attributes", index, "key"],
        });
      } else {
        seen.add(normalizedKey);
      }
    });
  });
